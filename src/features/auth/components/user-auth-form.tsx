"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useSignInMutation, useMeQuery } from "@/store/features/auth/authApi";
import { useVerifyLoginMutation } from "@/store/features/twoFactor/twoFactorApi";
import { useSendOtpMutation } from "@/store/features/twoFactor/twoFactorApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

import { Icons } from "@/components/icons";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button as UIButton } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import {
  TWO_FACTOR_METHODS,
  AVAILABLE_TWO_FACTOR_METHODS,
  AUTHENTICATOR_TYPES,
} from "@/constants/two-factor";
import OTPInput from "./OTPInput";
import { setCookie } from "@/lib/utils";
import { safeLocalStorage } from "@/utils/localStorage";

const REMEMBER_ME_KEY = "rememberMe";
const REMEMBER_IDENTIFIER_KEY = "rememberIdentifier";

const PROVIDER_LABELS: Record<string, string> = {
  AUTHENTICATOR_APP: "Authenticator App",
};

const PROVIDER_ICONS: Record<string, JSX.Element> = {
  AUTHENTICATOR_APP: <Icons.smartphone className="h-4 w-4 text-blue-600" />,
};

const formSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, { message: "Email hoặc tên đăng nhập là bắt buộc" }),
  password: z
    .string()
    .min(8, { message: "Mật khẩu phải có ít nhất 8 ký tự" })
    .regex(/[a-z]/, { message: "Mật khẩu phải có chữ thường" })
    .regex(/[A-Z]/, { message: "Mật khẩu phải có chữ hoa" })
    .regex(/[0-9]/, { message: "Mật khẩu phải có số" })
    .regex(/[^a-zA-Z0-9]/, { message: "Mật khẩu phải có ký tự đặc biệt" }),
  rememberMe: z.boolean().optional(),
});

type UserFormValue = z.infer<typeof formSchema>;

interface UserAuthFormProps {
  setHideWelcome?: (hide: boolean) => void;
}

export default function UserAuthForm({ setHideWelcome }: UserAuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [login] = useSignInMutation();
  const { refetch: refetchMe } = useMeQuery();
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isAccountLocked, setIsAccountLocked] = useState<null | string>(null);
  const [twoFAModal, setTwoFAModal] = useState<{
    open: boolean;
    methods: any[];
    userId?: string;
  }>({ open: false, methods: [] });
  const [selectedMethod, setSelectedMethod] = useState<any>(null);
  const [otpCode, setOtpCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verify2FALogin] = useVerifyLoginMutation();
  const [sendOtp, { isLoading: isSendingOtp }] = useSendOtpMutation();
  const [sendOtpError, setSendOtpError] = useState<string | null>(null);

  const form = useForm<UserFormValue>({
    defaultValues: {
      identifier: "",
      password: "",
      rememberMe: false,
    },
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    try {
      const remembered = safeLocalStorage.getItem(REMEMBER_ME_KEY) === "true";
      const savedIdentifier =
        safeLocalStorage.getItem(REMEMBER_IDENTIFIER_KEY) || "";
      form.setValue("rememberMe", remembered);
      if (remembered && savedIdentifier) {
        form.setValue("identifier", savedIdentifier);
      }
    } catch (_) {
      // no-op: access to localStorage might fail in some environments
    }
  }, []);

  const onSubmit = async (data: UserFormValue) => {
    try {
      setIsLoading(true);
      setGlobalError(null);
      // Detect if identifier is email or username
      const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.identifier);
      const loginPayload = isEmail
        ? {
            email: data.identifier,
            password: data.password,
            rememberMe: data.rememberMe,
          }
        : {
            userName: data.identifier,
            password: data.password,
            rememberMe: data.rememberMe,
          };

      const loginResponse: any = await login(loginPayload).unwrap();

      if (
        loginResponse.code === "2FA_REQUIRED" &&
        loginResponse.data?.methods
      ) {
        setTwoFAModal({
          open: true,
          methods: loginResponse.data.methods,
          userId: loginResponse.data.userId,
        });
        setIsLoading(false);
        return;
      }
      if (loginResponse.succeeded) {
        // Persist rememberMe preference and identifier
        try {
          if (data.rememberMe) {
            safeLocalStorage.setItem(REMEMBER_ME_KEY, "true");
            safeLocalStorage.setItem(REMEMBER_IDENTIFIER_KEY, data.identifier);
          } else {
            safeLocalStorage.removeItem(REMEMBER_ME_KEY);
            safeLocalStorage.removeItem(REMEMBER_IDENTIFIER_KEY);
          }
        } catch (_) {
          // ignore storage errors
        }
        // Refetch /me to update user info after login
        // setCookie("access_token", loginResponse.data.accessToken);
        // setCookie("refresh_token", loginResponse.data.refreshToken);
        safeLocalStorage.setItem("deviceId", loginResponse.data.deviceId);
        setCookie("deviceId", loginResponse.data.deviceId);
        await refetchMe();
        toast.success("Đăng nhập thành công", {
          icon: (
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-green-100 border border-green-400">
              <Icons.check className="text-green-500 w-5 h-5" />
            </span>
          ),
        });
      } else {
        toast.error("Đăng nhập thất bại", {
          icon: (
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#EC2D30BD] ">
              <Icons.close className="text-white w-5 h-5" />
            </span>
          ),
        });
      }
    } catch (error: any) {
      if (error.data?.code == "WRONG_PASSWORD") {
        form.setError("password", {
          message: error.data?.message,
        });
        toast.error("Đăng nhập thất bại!", {
          icon: (
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#EC2D30BD] ">
              <Icons.close className="text-white w-5 h-5" />
            </span>
          ),
        });
      } else if (error.data?.message == "NON_EXISTING_USER") {
        form.setError("identifier", {
          message: "Email hoặc tên đăng nhập không tồn tại",
        });
      } else if (error.data?.code === "LOGIN_ATTEMPTS_EXCEEDED") {
        // setIsAccountLocked(form.getValues("identifier"));
        if (setHideWelcome) setHideWelcome(true);
      } else if (error.data?.code == "ACCOUNT_DELETED") {
        toast.error(error.data?.message, {
          icon: (
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#EC2D30BD] ">
              <Icons.close className="text-white w-5 h-5" />
            </span>
          ),
        });
      } else if (error.data?.message === "LOGIN_ATTEMPTS_EXCEEDED") {
        toast.error("Đăng nhập thất bại", {
          icon: (
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#EC2D30BD] ">
              <Icons.close className="text-white w-5 h-5" />
            </span>
          ),
        });
        setIsAccountLocked(form.getValues("identifier"));
      } else {
        toast.error("Đăng nhập thất bại", {
          icon: (
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#EC2D30BD] ">
              <Icons.close className="text-white w-5 h-5" />
            </span>
          ),
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handle2FAVerify = async () => {
    if (!selectedMethod) return;
    setVerifying(true);
    setVerifyError(null);
    try {
      if (selectedMethod.key === AVAILABLE_TWO_FACTOR_METHODS[1]) {
        const emailRes = await verify2FALogin({
          method: selectedMethod.key,
          provider: selectedMethod.type,
          code: otpCode,
          value: form.getValues("identifier"),
          token: selectedMethod.token,
        }).unwrap();
        if (!emailRes.succeeded) {
          setVerifyError(emailRes.message || "Mã xác thực không đúng");
          setVerifying(false);
          return;
        }
        setTwoFAModal({ open: false, methods: [] });
        setSelectedMethod(null);
        setOtpCode("");
        setVerifying(false);
        setVerifyError(null);
        toast.success("Xác thực 2FA thành công!");
        router.push("/dashboard");
      } else {
        const res = await verify2FALogin({
          method: selectedMethod.key,
          provider: selectedMethod.type,
          code: otpCode,
          value: form.getValues("identifier"),
        }).unwrap();
        if (!res.succeeded) {
          setVerifyError(res.message || "Mã xác thực không đúng");
          setVerifying(false);
          return;
        }
        setTwoFAModal({ open: false, methods: [] });
        setSelectedMethod(null);
        setOtpCode("");
        setVerifying(false);
        setVerifyError(null);
        toast.success("Xác thực 2FA thành công!");
        router.push("/dashboard");
      }
    } catch (e: any) {
      toast.error(
        e?.data?.message == "Invalid or expired OTP/token"
          ? "Mã xác thực không hợp lệ"
          : e?.data?.message == "Invalid OTP/token"
            ? "Mã xác thực không hợp lệ"
            : e?.data?.message == "Invalid code"
              ? "Mã xác thực không hợp lệ"
              : e?.data?.message || "Lỗi xác thực 2FA"
      );
      setVerifying(false);
    }
  };

  if (isAccountLocked) {
    return (
      <>
        <Form {...form}>
          <div className="space-y-4">
            {globalError && (
              <div className="flex gap-2 text-red-600 mb-2 justify-center items-center m-auto w-[80%]">
                <Icons.circleAlert className="text-red-500 w-10 h-10" />
                <div>
                  <div>{globalError}</div>
                </div>
              </div>
            )}
            <FormField
              control={form.control}
              name="identifier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">
                    Email <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập email của bạn"
                      disabled={isLoading}
                      {...field}
                      className="bg-background focus-visible:outline-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">
                    <div className="flex items-center justify-between w-full">
                      <div>
                        Mật khẩu <span className="text-red-500">*</span>
                      </div>
                      <div
                        className="text-[#1E418C] text-sm  focus:outline-none hover:opacity-70 cursor-pointer p-0"
                        onClick={() => router.push("/auth/forgot-password")}
                      >
                        Quên mật khẩu
                      </div>
                    </div>
                  </FormLabel>

                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Nhập mật khẩu của bạn"
                        disabled={isLoading}
                        {...field}
                        className="[&::-ms-reveal]:hidden [&::-webkit-textfield-decoration-container]:hidden"
                        style={{
                          ...({
                            WebkitTextSecurity: showPassword ? "none" : "disc",
                          } as any),
                        }}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                        aria-label={
                          showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                        }
                      >
                        {showPassword ? (
                          <Icons.eye className="w-5 h-5" />
                        ) : (
                          <Icons.eyeOff className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Remember Me Checkbox */}
            <FormField
              control={form.control}
              name="rememberMe"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isLoading}
                      className="mt-0.5"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel
                      className="text-sm font-normal text-gray-600 cursor-pointer hover:text-gray-800 transition-colors"
                      onClick={() => {
                        const currentValue = form.getValues("rememberMe");
                        form.setValue("rememberMe", !currentValue);
                      }}
                    >
                      Ghi nhớ đăng nhập
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isLoading}
              onClick={form.handleSubmit(onSubmit)}
              className="w-full  text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] cursor-pointer"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <Icons.spinner className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                  Đang đăng nhập...
                </div>
              ) : (
                "Đăng nhập"
              )}
            </Button>
          </div>
        </Form>
        {/* 2FA Modal */}
        <Dialog
          open={twoFAModal.open}
          onOpenChange={(open) => setTwoFAModal((prev) => ({ ...prev, open }))}
        >
          <DialogContent className="sm:max-w-sm">
            <DialogHeader className="text-center">
              {selectedMethod ? (
                ""
              ) : (
                <DialogTitle className="text-lg font-semibold">
                  Chọn phương thức xác thực 2FA
                  <div className="text-sm text-gray-500 mb-2">
                    Chọn cách xác thực để đăng nhập
                  </div>
                </DialogTitle>
              )}
            </DialogHeader>
            {!selectedMethod ? (
              <div className="space-y-2 mt-4">
                {twoFAModal.methods.map((method, idx) => {
                  let label: string =
                    TWO_FACTOR_METHODS[
                      method.key as keyof typeof TWO_FACTOR_METHODS
                    ]?.name || method.key;
                  let description: string =
                    TWO_FACTOR_METHODS[
                      method.key as keyof typeof TWO_FACTOR_METHODS
                    ]?.description || "";
                  let icon = (
                    <Icons.smartphone className="h-4 w-4 text-blue-600" />
                  );
                  if (
                    method.key === AVAILABLE_TWO_FACTOR_METHODS[0] &&
                    method.type
                  ) {
                    label = PROVIDER_LABELS[method.type] || "Authenticator App";
                    icon = PROVIDER_ICONS[method.type] || icon;
                    description =
                      AUTHENTICATOR_TYPES[
                        method.type as keyof typeof AUTHENTICATOR_TYPES
                      ]?.description || description;
                  } else if (method.key === AVAILABLE_TWO_FACTOR_METHODS[1]) {
                    icon = <Icons.mail className="h-4 w-4 text-purple-600" />;
                  } else if (method.key === AVAILABLE_TWO_FACTOR_METHODS[4]) {
                    icon = <Icons.message className="h-4 w-4 text-green-600" />;
                  } else if (method.key === AVAILABLE_TWO_FACTOR_METHODS[2]) {
                    icon = <Icons.telegram className="h-4 w-4" />;
                  } else if (method.key === AVAILABLE_TWO_FACTOR_METHODS[3]) {
                    icon = <Icons.zalo size={16} />;
                  }
                  return (
                    <button
                      key={method.key + idx}
                      onClick={async () => {
                        setSelectedMethod(method);
                        if (method.key === AVAILABLE_TWO_FACTOR_METHODS[1]) {
                          setSendOtpError(null);
                          try {
                            const res = await sendOtp({
                              method: method.key,
                              value: method.value,
                            }).unwrap();
                            if (res.data.token) {
                              setSelectedMethod({
                                ...method,
                                token: res.data.token,
                              });
                            }
                          } catch (e: any) {
                            setSendOtpError(
                              e?.data?.message || "Không thể gửi mã OTP"
                            );
                          }
                        }
                      }}
                      className={`w-full p-3 text-left rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group flex items-center justify-between`}
                      type="button"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                          {icon}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900 group-hover:text-blue-900 transition-colors flex items-center gap-2">
                            {label}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {description}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                      {isSendingOtp &&
                        method.key === AVAILABLE_TWO_FACTOR_METHODS[1] && (
                          <span className="ml-2 animate-spin">⏳</span>
                        )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  Nhập mã OTP từ{" "}
                  {selectedMethod.key === AVAILABLE_TWO_FACTOR_METHODS[1]
                    ? `email (${selectedMethod.value})`
                    : `ứng dụng (${selectedMethod.type?.replace("_AUTHENTICATOR", "")})`}
                  :
                </div>
                <OTPInput
                  value={otpCode}
                  onChange={setOtpCode}
                  length={6}
                  autoFocus
                  disabled={verifying}
                  hasError={!!verifyError}
                  name="otp-login"
                />
                {verifyError && (
                  <div className="text-red-600 text-sm">{verifyError}</div>
                )}
                <div className="flex gap-2 justify-end">
                  <UIButton
                    variant="outline"
                    onClick={() => {
                      setSelectedMethod(null);
                      setOtpCode("");
                      setVerifyError(null);
                    }}
                  >
                    Quay lại
                  </UIButton>
                  <UIButton
                    onClick={handle2FAVerify}
                    disabled={verifying || !otpCode}
                  >
                    {verifying ? (
                      <span className="animate-spin mr-2">⏳</span>
                    ) : null}
                    Xác thực
                  </UIButton>
                </div>
              </div>
            )}
            {sendOtpError && (
              <div className="text-red-600 text-sm mt-2 text-center">
                {sendOtpError}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      <Form {...form}>
        <div className="space-y-4">
          {globalError && (
            <div className="flex gap-2 text-red-600 mb-2 justify-center items-center m-auto w-[80%]">
              <Icons.circleAlert className="text-red-500 w-10 h-10" />
              <div>
                <div>{globalError}</div>
              </div>
            </div>
          )}
          <FormField
            control={form.control}
            name="identifier"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black">
                  Email hoặc tên đăng nhập{" "}
                  <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nhập email hoặc tên đăng nhập của bạn"
                    disabled={isLoading}
                    {...field}
                    className="bg-background focus-visible:outline-none"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={(e) => {
                      const trim = e.target.value.trim();
                      field.onChange(trim);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black">
                  <div className="flex items-center justify-between w-full">
                    <div>
                      Mật khẩu <span className="text-red-500">*</span>
                    </div>
                    <div
                      className="text-[#1E418C] text-sm  focus:outline-none hover:opacity-70 cursor-pointer p-0"
                      onClick={() => router.push("/auth/forgot-password")}
                    >
                      Quên mật khẩu
                    </div>
                  </div>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Nhập mật khẩu của bạn"
                      disabled={isLoading}
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        form.clearErrors("password");
                      }}
                      className="[&::-ms-reveal]:hidden [&::-webkit-textfield-decoration-container]:hidden"
                      style={{
                        ...({
                          WebkitTextSecurity: showPassword ? "none" : "disc",
                        } as any),
                      }}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                      aria-label={
                        showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                      }
                    >
                      {showPassword ? (
                        <Icons.eye className="w-5 h-5" />
                      ) : (
                        <Icons.eyeOff className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Remember Me Checkbox */}
          <FormField
            control={form.control}
            name="rememberMe"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isLoading}
                    className="mt-0.5"
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel
                    className="text-sm font-normal text-gray-600 cursor-pointer hover:text-gray-800 transition-colors"
                    onClick={() => {
                      const currentValue = form.getValues("rememberMe");
                      form.setValue("rememberMe", !currentValue);
                    }}
                  >
                    Ghi nhớ đăng nhập
                  </FormLabel>
                </div>
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isLoading}
            onClick={form.handleSubmit(onSubmit)}
            className="w-full  text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02]"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <Icons.spinner className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                Đang đăng nhập...
              </div>
            ) : (
              "Đăng nhập"
            )}
          </Button>
        </div>
      </Form>
      {/* 2FA Modal */}
      <Dialog
        open={twoFAModal.open}
        onOpenChange={(open) => setTwoFAModal((prev) => ({ ...prev, open }))}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader className="text-center">
            {selectedMethod ? (
              ""
            ) : (
              <DialogTitle className="text-lg font-semibold">
                Chọn phương thức xác thực 2FA
                <div className="text-sm text-gray-500 mb-2">
                  Chọn cách xác thực để đăng nhập
                </div>
              </DialogTitle>
            )}
          </DialogHeader>
          {!selectedMethod ? (
            <div className="space-y-2 mt-4">
              {twoFAModal.methods.map((method, idx) => {
                let label: string =
                  TWO_FACTOR_METHODS[
                    method.key as keyof typeof TWO_FACTOR_METHODS
                  ]?.name || method.key;
                let description: string =
                  TWO_FACTOR_METHODS[
                    method.key as keyof typeof TWO_FACTOR_METHODS
                  ]?.description || "";
                let icon = (
                  <Icons.smartphone className="h-4 w-4 text-blue-600" />
                );
                if (
                  method.key === AVAILABLE_TWO_FACTOR_METHODS[0] &&
                  method.type
                ) {
                  label = PROVIDER_LABELS[method.type] || "Authenticator App";
                  icon = PROVIDER_ICONS[method.type] || icon;
                  description =
                    AUTHENTICATOR_TYPES[
                      method.type as keyof typeof AUTHENTICATOR_TYPES
                    ]?.description || description;
                } else if (method.key === AVAILABLE_TWO_FACTOR_METHODS[1]) {
                  icon = <Icons.mail className="h-4 w-4 text-purple-600" />;
                } else if (method.key === AVAILABLE_TWO_FACTOR_METHODS[4]) {
                  icon = <Icons.message className="h-4 w-4 text-green-600" />;
                } else if (method.key === AVAILABLE_TWO_FACTOR_METHODS[2]) {
                  icon = <Icons.telegram className="h-4 w-4" />;
                } else if (method.key === AVAILABLE_TWO_FACTOR_METHODS[3]) {
                  icon = <Icons.zalo size={16} />;
                }
                return (
                  <button
                    key={method.key + idx}
                    onClick={async () => {
                      setSelectedMethod(method);
                      if (method.key === AVAILABLE_TWO_FACTOR_METHODS[1]) {
                        setSendOtpError(null);
                        try {
                          const res = await sendOtp({
                            method: method.key,
                            value: method.value,
                          }).unwrap();
                          if (res.data.token) {
                            setSelectedMethod({
                              ...method,
                              token: res.data.token,
                            });
                          }
                        } catch (e: any) {
                          setSendOtpError(
                            e?.data?.message || "Không thể gửi mã OTP"
                          );
                        }
                      }
                    }}
                    className={`w-full p-3 text-left rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group flex items-center justify-between`}
                    type="button"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                        {icon}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 group-hover:text-blue-900 transition-colors flex items-center gap-2">
                          {label}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {description}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                    {isSendingOtp &&
                      method.key === AVAILABLE_TWO_FACTOR_METHODS[1] && (
                        <span className="ml-2 animate-spin">⏳</span>
                      )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                Nhập mã OTP từ{" "}
                {selectedMethod.key === AVAILABLE_TWO_FACTOR_METHODS[1]
                  ? `email (${selectedMethod.value})`
                  : `ứng dụng (${selectedMethod.type?.replace("_AUTHENTICATOR", "")})`}
                :
              </div>
              <OTPInput
                value={otpCode}
                onChange={setOtpCode}
                length={6}
                autoFocus
                disabled={verifying}
                hasError={!!verifyError}
                name="otp-login"
              />
              {verifyError && (
                <div className="text-red-600 text-sm">{verifyError}</div>
              )}
              <div className="flex gap-2 justify-end">
                <UIButton
                  variant="outline"
                  onClick={() => {
                    setSelectedMethod(null);
                    setOtpCode("");
                    setVerifyError(null);
                  }}
                >
                  Quay lại
                </UIButton>
                <UIButton
                  onClick={handle2FAVerify}
                  disabled={verifying || !otpCode}
                >
                  {verifying ? (
                    <span className="animate-spin mr-2">⏳</span>
                  ) : null}
                  Xác thực
                </UIButton>
              </div>
            </div>
          )}
          {sendOtpError && (
            <div className="text-red-600 text-sm mt-2 text-center">
              {sendOtpError}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
