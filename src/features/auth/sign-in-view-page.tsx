"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuth";
import UserAuthForm from "./components/user-auth-form";
import { Card, CardContent } from "@/components/ui/card";
import AuthLayout from "./components/auth-layout";
import { getDeviceInfoWithFingerprint } from "@/utils/device";
import {
  useSaveDeviceMutation,
  useMarkDeviceAsTrustedMutation,
} from "@/store/features/device/deviceApi";
import { useGetAllDevicesOfUserQuery } from "@/store/features/device/deviceApi";
import TrustedDeviceDialog from "./components/TrustedDeviceDialog";
import { detectAppName, detectDeviceType, setCookie } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { safeLocalStorage } from "@/utils/localStorage";

export default function SignInViewPage() {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();
  const [hideWelcome, setHideWelcome] = useState(false);
  const deviceId = safeLocalStorage.getItem("deviceId");
  const { data: devices, refetch } = useGetAllDevicesOfUserQuery({});
  const [saveDevice] = useSaveDeviceMutation();
  const [markDeviceAsTrusted] = useMarkDeviceAsTrustedMutation();
  const [showTrustDialog, setShowTrustDialog] = useState(false);
  const [isSavingDevice, setIsSavingDevice] = useState(false);

  const handleTrustDevice = async () => {
    setIsSavingDevice(true);

    const deviceId = safeLocalStorage.getItem("deviceId");
    if (deviceId) {
      markDeviceAsTrusted({ deviceId: deviceId, userId: user?.id ?? "" });
    }

    setTimeout(() => {
      setIsSavingDevice(false);
      setShowTrustDialog(false);

      // Add your save logic here
    }, 1000);
    router.replace("/dashboard");
  };
  const handleSkipTrust = () => {
    setShowTrustDialog(false);
    router.replace("/dashboard");
  };
  const handleReturnLogin = () => {
    setHideWelcome(false);
  };
  useEffect(() => {
    // Always set deviceId cookie on mount if not already set
    if (!isLoading && user) {
      (async () => {
        const deviceInfo = await getDeviceInfoWithFingerprint();
        setCookie("deviceId", deviceInfo.id);
        const device = {
          deviceId: deviceInfo.id,
          deviceType: detectDeviceType(deviceInfo.userAgent),
          appName: detectAppName(deviceInfo.userAgent),
        };
        saveDevice(device);
      })();

      refetch().then((result) => {
        const isTrustedDevice = result.data?.some(
          (device) => device.deviceId == deviceId && device.status === "ACT"
        );
        if (!isTrustedDevice) {
          setTimeout(() => {
            setShowTrustDialog(true);
          }, 1000);
        } else {
          router.replace("/dashboard");
        }
      });
    }
  }, [user, isLoading, router]);

  return (
    <AuthLayout>
      <div className="w-full max-w-lg space-y-8">
        <div className="bg-white rounded-2xl  p-8  transform transition-all duration-300 ">
          {/* Card */}
          <Card className="w-full shadow-none border-none bg-transparent">
            <CardContent className="p-0">
              {!hideWelcome && (
                <>
                  <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      Chào mừng trở lại!
                    </h1>
                    <p className="text-gray-600 text-base">
                      Nhập thông tin của bạn để đăng nhập vào tài khoản
                    </p>
                  </div>
                  <UserAuthForm setHideWelcome={setHideWelcome} />
                </>
              )}
              {hideWelcome && (
                <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center bg-white">
                  <h1 className="text-3xl font-bold text-red-600 mb-4">
                    Tài khoản của bạn bị tạm khóa
                  </h1>
                  <p className="text-lg mb-6 max-w-md">
                    Vui lòng liên hệ quản trị viên qua số{" "}
                    <span className="text-red-600">19009898</span> để biết thêm
                    thông tin
                  </p>
                  <Button onClick={handleReturnLogin}>
                    ← Quay về trang đăng nhập
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <TrustedDeviceDialog
        open={showTrustDialog}
        onClose={handleSkipTrust}
        devices={devices}
        isLoading={isSavingDevice}
        onTrust={handleTrustDevice}
        onSkip={handleSkipTrust}
      />
    </AuthLayout>
  );
}
