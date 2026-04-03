"use client";

import { Button } from "@/components/ui/button";
import { AlertModal } from "@/components/modal/alert-modal";
import { useState } from "react";
import { HistoryDevice } from "@/types/user-device";
import { useRevokeDeviceMutation } from "@/store/features/device/deviceApi";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useRevokeDeviceWith2FAMutation } from "@/store/features/device/deviceApi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button as UIButton } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import OTPInput from "@/features/auth/components/OTPInput";
import {
  AVAILABLE_TWO_FACTOR_METHODS,
  TWO_FACTOR_METHODS,
  AUTHENTICATOR_TYPES,
} from "@/constants/two-factor";
import { useSendOtpMutation } from "@/store/features/twoFactor/twoFactorApi";

interface CellActionProps {
  data: HistoryDevice;
  onRevoke?: (device: HistoryDevice) => void;
}

export const CellAction: React.FC<CellActionProps> = ({ data, onRevoke }) => {
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);
  const [revokeDevice, { isLoading }] = useRevokeDeviceMutation();
  const [loading, setLoading] = useState(false);
  const [show2FADialog, setShow2FADialog] = useState(false);
  const [twoFAMethods, setTwoFAMethods] = useState<any[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<any>(null);
  const [twoFACode, setTwoFACode] = useState("");
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [sendOtp, { isLoading: isSendingOtp }] = useSendOtpMutation();
  const [sendOtpError, setSendOtpError] = useState<string | null>(null);
  const [revoke2FADevice] = useRevokeDeviceWith2FAMutation();

  const currentDeviceId = Cookies.get("deviceId");
  const isCurrentDevice = data.DeviceId === currentDeviceId;

  const handleRevokeClick = () => {
    setShowRevokeDialog(true);
  };

  const handleRevokeConfirm = async () => {
    setLoading(true);
    try {
      await revokeDevice(data.DeviceId).unwrap();
      toast.success("Thu hồi phiên đăng nhập thành công");
      onRevoke?.(data);
    } catch (error: any) {
      // Nếu lỗi yêu cầu xác minh 2FA
      if (error?.data?.code === "2FA_REQUIRED" && error?.data?.methods) {
        setTwoFAMethods(error.data.methods);
        setShow2FADialog(true);
      } else {
        toast.error("Thu hồi phiên đăng nhập thất bại");
      }
    } finally {
      setLoading(false);
      setShowRevokeDialog(false);
    }
  };

  const handle2FAConfirm = async () => {
    if (!selectedMethod) return;
    setLoading(true);
    setVerifyError(null);
    try {
      const payload: any = {
        id: data.DeviceId,
        method: selectedMethod.key,
        provider: selectedMethod.type,
        code: twoFACode,
        value: selectedMethod.value,
        token: selectedMethod.token,
      };
      await revoke2FADevice(payload).unwrap();
      toast.success("Thu hồi phiên đăng nhập thành công");
      onRevoke?.(data);
      setShow2FADialog(false);
      setSelectedMethod(null);
      setTwoFACode("");
      setVerifyError(null);
    } catch (error: any) {
      setVerifyError(error?.data?.message || "Xác minh 2FA thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeCancel = () => {
    setShowRevokeDialog(false);
  };

  return (
    <>
      {isCurrentDevice ? (
        <span
          className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-md bg-primary text-white cursor-not-allowed opacity-80"
          title="Phiên đăng nhập hiện tại không thể thu hồi"
        >
          Phiên đăng nhập này
        </span>
      ) : data.Status === "ACT" || data.Status === "INA" ? (
        <Button
          variant="destructive"
          size="sm"
          onClick={handleRevokeClick}
          className="px-3 py-1 cursor-pointer"
        >
          Thu hồi
        </Button>
      ) : (
        <span
          className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-md bg-muted text-muted-foreground cursor-not-allowed"
          title="Thiết bị không hoạt động, không thể thu hồi"
        >
          Không thể thu hồi
        </span>
      )}

      <AlertModal
        title="Xác nhận thu hồi phiên đăng nhập"
        description="Bạn có chắc chắn muốn thu hồi phiên đăng nhập này không? Hành động này không thể hoàn tác."
        isOpen={showRevokeDialog}
        onClose={handleRevokeCancel}
        onConfirm={handleRevokeConfirm}
        loading={loading || isLoading}
      />
      {/* Modal xác thực 2FA */}
      <Dialog open={show2FADialog} onOpenChange={setShow2FADialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader className="text-center">
            {selectedMethod ? (
              ""
            ) : (
              <DialogTitle className="text-lg font-semibold">
                Chọn phương thức xác thực 2FA
                <div className="text-sm text-gray-500 mb-2">
                  Chọn cách xác thực để thu hồi thiết bị
                </div>
              </DialogTitle>
            )}
          </DialogHeader>
          {!selectedMethod ? (
            <div className="space-y-2 mt-4">
              {twoFAMethods.map((method, idx) => {
                let label: string =
                  TWO_FACTOR_METHODS[
                    method.key as keyof typeof TWO_FACTOR_METHODS
                  ]?.name || method.key;
                let description: string =
                  TWO_FACTOR_METHODS[
                    method.key as keyof typeof TWO_FACTOR_METHODS
                  ]?.description || "";
                const icon = <ChevronRight className="h-4 w-4 text-gray-400" />;
                if (
                  method.key === AVAILABLE_TWO_FACTOR_METHODS[0] &&
                  method.type
                ) {
                  label = method.type.replace(
                    "_AUTHENTICATOR",
                    " Authenticator"
                  );
                  description =
                    AUTHENTICATOR_TYPES[
                      method.type as keyof typeof AUTHENTICATOR_TYPES
                    ]?.description || description;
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
                    className="w-full p-3 text-left rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group flex items-center justify-between"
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
                value={twoFACode}
                onChange={setTwoFACode}
                length={6}
                autoFocus
                disabled={loading}
                hasError={!!verifyError}
                name="otp-revoke"
              />
              {verifyError && (
                <div className="text-red-600 text-sm">{verifyError}</div>
              )}
              <div className="flex gap-2 justify-end">
                <UIButton
                  variant="outline"
                  onClick={() => {
                    setSelectedMethod(null);
                    setTwoFACode("");
                    setVerifyError(null);
                  }}
                >
                  Quay lại
                </UIButton>
                <UIButton
                  onClick={handle2FAConfirm}
                  disabled={loading || !twoFACode}
                >
                  {loading ? (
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
};
