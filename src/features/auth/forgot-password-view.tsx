"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useRequestOtpMutation } from "@/store/features/auth/authApi";
import { useSessionCheck } from "@/hooks/useSessionCheck";
import { emailSchema, EmailSchema } from "@/features/auth/validations/schema";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import AuthLayout from "./components/auth-layout";
import type { BaseResponse } from "@/types/response";
import { Spinner } from "@/components/ui/spinner";
import { ErrorIcon } from "@/components/icons/ErrorIcon";

export default function ForgotPasswordPage() {
  const { isLoading } = useSessionCheck({
    redirectTo: "/dashboard-overview",
    requireAuth: false,
  });

  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EmailSchema>({
    resolver: zodResolver(emailSchema),
  });

  const [requestOtp] = useRequestOtpMutation();

  const onSubmit = async (formData: EmailSchema) => {
    try {
      const res = await requestOtp({ email: formData.email }).unwrap();
      if (!res.data?.activationToken) {
        setError("email", {
          message: "Không thể gửi OTP. Vui lòng thử lại sau.",
        });
        return;
      }
      toast.success(res.message || "OTP đã được gửi đến email của bạn!");
      router.push(
        `/auth/otp-verification?email=${encodeURIComponent(formData.email)}&token=${res.data?.activationToken}`
      );
    } catch (err: any) {
      const msg =
        (err?.data as BaseResponse)?.message ??
        "Đã có lỗi xảy ra. Vui lòng thử lại.";

      setError("email", { message: msg });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Spinner />
      </div>
    );
  }

  return (
    <AuthLayout>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl md:text-xl text-center font-bold">
            Vui lòng nhập email của bạn để cấp
            <br />
            lại mật khẩu
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-base font-medium text-gray-700 mb-1"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="email"
                  autoFocus
                  maxLength={255}
                  placeholder="Nhập email của bạn"
                  disabled={isSubmitting}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 
                    focus:ring-green-700 focus:border-transparent transition-all duration-200 
                    text-base ${errors.email ? "border-red-500 text-red-700" : "border-gray-300"}`}
                  {...register("email")}
                />
                {errors.email?.message && (
                  <p className="flex items-center text-sm text-red-500 mt-2">
                    <ErrorIcon className="w-4 h-4 mr-1" />
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <CardFooter className="p-0 py-8 flex flex-col gap-4">
              <Button
                type="submit"
                className="w-full bg-[#336310] text-white hover:bg-[#4e7c26] transition-colors duration-200 cursor-pointer flex items-center justify-center"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <Spinner />
                    Đang gửi...
                  </div>
                ) : (
                  "Tiếp tục"
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push("/auth/sign-in")}
                className="w-full text-green-700 hover:underline font-medium transition-colors duration-200 cursor-pointer"
              >
                ← Quay lại trang đăng nhập
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
