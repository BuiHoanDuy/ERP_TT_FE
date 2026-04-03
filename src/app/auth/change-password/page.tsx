"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Lock, AlertTriangle } from "lucide-react";
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";
import { useSetFirstPasswordMutation } from "@/store/features/auth/authApi";
import { toast } from "sonner";
import AuthLayout from "@/features/auth/components/auth-layout";
import { useSearchParams } from "next/navigation";

export default function ChangePasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [setFirstPassword, { isLoading, isSuccess }] =
    useSetFirstPasswordMutation();

  const handleUpdatePassword = async (newPassword: string) => {
    if (!token) {
      toast.error("Token không hợp lệ. Vui lòng kiểm tra lại liên kết.");
      return;
    }

    const payload = {
      token,
      password: newPassword,
    };

    try {
      await setFirstPassword(payload).unwrap();
    } catch (error: any) {
      if (error?.code === "TOKEN_EXPIRED") {
        toast.error(
          "Mã xác thực không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu lại liên kết đặt mật khẩu."
        );
      } else {
        toast.error("Có lỗi xảy ra khi cập nhật mật khẩu");
      }
    }
  };

  useEffect(() => {
    if (isSuccess) {
      toast.success("Mật khẩu đã được cập nhật thành công");
      router.push("/auth/sign-in");
    }
  }, [isSuccess, router]);

  return (
    <AuthLayout>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <Lock className="h-6 w-6 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Nhập mật khẩu của bạn
          </CardTitle>
          <p className="text-sm text-gray-600 mt-2">
            Vui lòng nhập mật khẩu của bạn để tiếp tục
          </p>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Bạn phải nhập mật khẩu trước khi có thể sử dụng hệ thống.
            </AlertDescription>
          </Alert>

          <ChangePasswordForm
            onUpdatePassword={handleUpdatePassword}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
