"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useActivateMutation } from "@/store/features/auth/authApi";
import AuthLayout from "@/features/auth/components/auth-layout";

export default function ActivatePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<
    "loading" | "success" | "error" | "activated" | "initial"
  >("initial");
  const [result, setResult] = useState({ title: "", message: "", button: "" });
  const [activate, { data, isLoading }] = useActivateMutation();
  const [hasActivated, setHasActivated] = useState(false);

  const handleActivate = async () => {
    const token = searchParams.get("token");
    if (!token) {
      setStatus("error");
      setResult({
        title: "Liên kết không hợp lệ",
        message: "Token không tồn tại.",
        button: "",
      });
      return;
    }
    await activate(token);
    setHasActivated(true);
  };

  useEffect(() => {
    if (!hasActivated) return;
    if (data) {
      if (data.code === "ACCOUNT_ACTIVATING") {
        setStatus("success");
        setResult({
          title: "Xác nhận thành công!",
          message: "Tài khoản của bạn đã được xác nhận thành công.",
          button: "Đặt mật khẩu cho tài khoản",
        });
      } else if (data.code === "ACCOUNT_CONFIRMED_NOT_ACTIVATED") {
        setStatus("success");
        setResult({
          title: "Đã xác nhận tài khoản!",
          message:
            "Tài khoản của bạn đã được xác nhận trước đó. Vui lòng đặt mật khẩu để tiếp tục.",
          button: "Đặt mật khẩu cho tài khoản",
        });
      } else if (data.code === "ACCOUNT_ACTIVATED") {
        setStatus("activated");
        setResult({
          title: "Tài khoản đã kích hoạt",
          message:
            "Tài khoản đã được kích hoạt, vui lòng đăng nhập để sử dụng.",
          button: "Đăng nhập",
        });
      } else {
        setStatus("error");
        setResult({
          title: "Xác nhận tham gia cửa hàng thất bại",
          message:
            data.message ||
            "Link kích hoạt hết hạn hoặc sai. Vui lòng liên hệ quản trị viên để được hỗ trợ.",
          button: "",
        });
      }
    }
  }, [hasActivated, data, searchParams]);

  const renderContent = () => {
    switch (status) {
      case "loading":
        return (
          <div className="flex flex-col items-center space-y-4 mb-4">
            <Loader2 className="h-16 w-16 animate-spin text-blue-600" />
            <p className="text-lg text-gray-600">
              Đang kiểm tra trạng thái tài khoản...
            </p>
          </div>
        );
      case "success":
        return (
          <Alert className="w-full max-w-sm mx-auto flex flex-col items-center text-center py-8 px-6 shadow-md">
            <CheckCircle
              className="h-24 w-24 text-green-800 mb-4 mx-auto"
              color="green"
            />
            <AlertTitle className="text-2xl font-bold text-green-800 mb-2">
              {result.title}
            </AlertTitle>
            <AlertDescription className="text-gray-600 mb-4">
              {result.message}
            </AlertDescription>
            {result.button && (
              <Button
                cursor
                className="w-full"
                onClick={() =>
                  router.push(
                    `/auth/change-password?token=${searchParams.get("token") || ""}`
                  )
                }
              >
                {result.button}
              </Button>
            )}
          </Alert>
        );
      case "activated":
        return (
          <Alert className="w-full max-w-sm mx-auto flex flex-col items-center text-center py-8 px-6 shadow-md">
            <CheckCircle
              className="h-24 w-24 text-green-800 mb-4 mx-auto"
              color="green"
            />
            <AlertTitle className="text-2xl font-bold text-green-800 mb-2">
              {result.title}
            </AlertTitle>
            <AlertDescription className="text-gray-600 mb-4">
              {result.message}
            </AlertDescription>
            <Button
              cursor
              className="w-full"
              onClick={() => router.replace("/auth/sign-in")}
            >
              {result.button}
            </Button>
          </Alert>
        );
      case "error":
        return (
          <Alert
            variant="destructive"
            className="w-full max-w-sm mx-auto flex flex-col items-center text-center py-8 px-6 shadow-md"
          >
            <XCircle
              className="h-24 w-24 text-red-800 mb-4 mx-auto"
              color="red"
            />
            <AlertTitle className="text-xl font-bold text-red-600 mb-2">
              {result.title}
            </AlertTitle>
            <AlertDescription className="text-base text-gray-500 font-normal mb-2">
              {result.message}
            </AlertDescription>
            <div className="text-sm text-gray-500 mt-2">
              Nếu bạn cần hỗ trợ, vui lòng liên hệ quản trị viên hệ thống để lấy
              lại liên kết kích hoạt.
            </div>
          </Alert>
        );
      default:
        return (
          <div className="mt-4 text-center">
            <Button cursor onClick={handleActivate} disabled={isLoading}>
              Xác nhận tham gia cửa hàng
            </Button>
          </div>
        );
    }
  };

  return (
    <AuthLayout backgroundClass="bg-white">
      <Card className="w-full max-w-md bg-white/95 backdrop-blur-lg shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            Xác nhận tham gia cửa hàng
          </CardTitle>
        </CardHeader>
        <CardContent>{renderContent()}</CardContent>
      </Card>
    </AuthLayout>
  );
}
