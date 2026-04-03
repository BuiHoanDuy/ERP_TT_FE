"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  resetPasswordSchema,
  ResetPasswordSchema,
} from "@/features/auth/validations/schema";

import { useResetPasswordMutation } from "@/store/features/auth/authApi";
import AuthLayout from "./components/auth-layout";
import PasswordInput from "./components/PasswordInput";
import {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import PasswordTooltip from "@/components/ui/password-tooltip";
import { Spinner } from "@/components/ui/spinner";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetToken = searchParams.get("token") || "";

  const [resetPassword, { isLoading, error }] = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordSchema>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    criteriaMode: "all",
  });

  const onSubmit = async (data: ResetPasswordSchema) => {
    try {
      await resetPassword({
        resetToken,
        newPassword: data.password,
      }).unwrap();
      router.push("/auth/sign-in");
    } catch (err) {
      console.error("Reset password failed:", err);
    }
  };

  if (!resetToken) {
    return (
      <AuthLayout>
        <p className="text-red-600 text-center">Liên kết không hợp lệ.</p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <Card className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 p-8">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Thay đổi mật khẩu
          </CardTitle>
          <p className="text-gray-600 text-sm mt-2 text-center">
            Vui lòng nhập mật khẩu mới
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div className="text-red-600 text-sm font-medium text-center">
                {(error as any)?.data?.message ||
                  "Có lỗi xảy ra. Vui lòng thử lại."}
              </div>
            )}

            <div className="space-y-1">
              <div className="flex items-center gap-1 text-sm font-medium text-gray-700">
                <label htmlFor="password" className="cursor-pointer">
                  Mật khẩu mới <span className="text-red-600">*</span>
                </label>
                <PasswordTooltip />
              </div>
              <PasswordInput
                id="password"
                placeholder="Nhập mật khẩu mới"
                {...register("password")}
                hasError={!!errors.password}
              />
              {errors.password && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="confirmPassword"
                className="text-sm font-medium text-gray-700"
              >
                Xác nhận mật khẩu <span className="text-red-600">*</span>
              </label>
              <PasswordInput
                id="confirmPassword"
                placeholder="Nhập lại mật khẩu"
                {...register("confirmPassword")}
                hasError={!!errors.confirmPassword}
              />
              {errors.confirmPassword && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <CardFooter className="p-0 pt-4 flex flex-col gap-4">
              <Button
                type="submit"
                className="w-full bg-[#336310] text-white hover:bg-[#4e7c26] transition-colors duration-200 cursor-pointer flex items-center justify-center"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Spinner />
                    Đang cập nhật...
                  </div>
                ) : (
                  "Cập nhật"
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full text-green-700 hover:underline cursor-pointer"
                onClick={() => router.push("/auth/sign-in")}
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
