"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { OTPVerificationDialog } from "@/components/ui/otp-verification-dialog";
import { TwoFactorStatusCard } from "./TwoFactorStatusCard";
import { MethodList } from "./MethodList";

import { AVAILABLE_TWO_FACTOR_METHODS } from "@/constants/two-factor";
import {
  useGet2FAStatusQuery,
  useAdd2FAMethodMutation,
  useDisable2FAMutation,
  useVerify2FAMutation,
  useRemove2FAMethodMutation,
  useSendOtpRemoveMethodMutation,
} from "@/store/features/twoFactor/twoFactorApi";
import { TwoFactorMethodType } from "@/types/two-factor";
import { useGetUserProfileQuery } from "@/store/features/userProfile/userProfileApi";

export function TwoFactorManagement({ userId }: { userId?: string }) {
  const { data, refetch, isLoading } = useGet2FAStatusQuery();
  const { data: userProfile } = useGetUserProfileQuery(undefined, {
    skip: !!userId,
  });
  const [add2FAMethod, { isLoading: isAdding }] = useAdd2FAMethodMutation();
  const [disable2FA, { isLoading: isDisabling }] = useDisable2FAMutation();
  const [verify2FA, { isLoading: isVerifying }] = useVerify2FAMutation();
  const [remove2FAMethod, { isLoading: isRemoving }] =
    useRemove2FAMethodMutation();
  const [sendOtpRemoveMethod] = useSendOtpRemoveMethodMutation();

  // OTP removal dialog state
  const [otpDialog, setOtpDialog] = useState<{
    open: boolean;
    method?: string;
    value?: string;
    code?: string;
    token?: string;
  }>({ open: false });

  // UI state
  const [isAddMethodOpen, setIsAddMethodOpen] = useState(false);
  const [pendingEnable, setPendingEnable] = useState(false);
  const [showDisableConfirm, setShowDisableConfirm] = useState(false);
  const [pendingDisable, setPendingDisable] = useState(false);

  // Verification dialog state
  const [qrDialog, setQrDialog] = useState<{
    open: boolean;
    qrCode?: string;
    secret?: string;
    method?: string;
    value?: string;
  }>({ open: false });
  const [emailDialog, setEmailDialog] = useState<{
    open: boolean;
    token?: string;
    method?: string;
    value?: string;
  }>({ open: false });

  // Dialog state change handlers
  const handleQrDialogChange = (open: boolean) =>
    setQrDialog((prev) => ({ ...prev, open }));
  const handleEmailDialogChange = (open: boolean) =>
    setEmailDialog((prev) => ({ ...prev, open }));
  const handleOtpDialogChange = (open: boolean) =>
    setOtpDialog((prev) => ({ ...prev, open }));
  const handleDisableConfirmCancel = () => setShowDisableConfirm(false);

  const is2FAEnabled = useMemo(() => data?.data?.enabled, [data]);
  const methods = useMemo(() => data?.data?.methods || [], [data]);

  function getOtpErrorMessage(error: any): string {
    const message = error?.data?.message;

    switch (message) {
      case "Invalid OTP code":
      case "Invalid OTP/token":
        return "Mã xác thực không hợp lệ";
      case "Invalid or expired OTP/token":
        return "Mã xác thực đã hết hạn hoặc không hợp lệ";
      default:
        return message || "Lỗi khi xử lý OTP";
    }
  }
  // Function to generate OTP removal dialog title
  const getOTPRemovalTitle = (method?: string) => {
    switch (method) {
      case AVAILABLE_TWO_FACTOR_METHODS[0]:
        return "Nhập mã OTP từ Ứng dụng xác thực để xác nhận xóa";
      case AVAILABLE_TWO_FACTOR_METHODS[1]:
        return "Nhập mã OTP từ email để xác nhận xóa";
      case AVAILABLE_TWO_FACTOR_METHODS[2]:
        return "Nhập mã OTP từ Telegram để xác nhận xóa";
      case AVAILABLE_TWO_FACTOR_METHODS[3]:
        return "Nhập mã OTP từ Zalo để xác nhận xóa";
      case AVAILABLE_TWO_FACTOR_METHODS[4]:
        return "Nhập mã OTP từ SMS để xác nhận xóa";
      default:
        return "Nhập mã OTP để xác nhận xóa phương thức";
    }
  };
  // Add state to track which method is being sent OTP for removal
  const [sendingOtpMethod, setSendingOtpMethod] = useState<string | null>(null);
  // Use the custom hook for OTP removal
  const handleMethodRemoval = async (method: any) => {
    try {
      setSendingOtpMethod(method.key); // set loading for this method
      const res = await sendOtpRemoveMethod({ method: method.key });

      const token =
        method.key === AVAILABLE_TWO_FACTOR_METHODS[1] && res?.data?.data?.token
          ? res.data.data.token
          : undefined;

      setOtpDialog({
        open: true,
        method: method.key,
        value: method.value,
        token: token,
      });
    } catch (e: any) {
      toast.error(e?.data?.message || "Lỗi khi gửi mã xác thực để xóa");
    } finally {
      setSendingOtpMethod(null); // reset loading
    }
  };
  const handleOTPRemoval = async (code: string, otpDialog: any) => {
    try {
      const payload: any = {
        method: otpDialog.method,
        code: code,
      };

      if (
        otpDialog.method === AVAILABLE_TWO_FACTOR_METHODS[1] &&
        otpDialog.token
      ) {
        payload.token = otpDialog.token;
      }

      await remove2FAMethod(payload).unwrap();

      toast.success("Đã xóa phương thức thành công");
      setOtpDialog({ open: false });
      refetch();
    } catch (e: any) {
      toast.error(getOtpErrorMessage(e));
    }
  };

  // Handlers
  const handleGlobalToggle = async (isEnabled: boolean) => {
    if (isEnabled) {
      setPendingEnable(true);
      setIsAddMethodOpen(true);
    } else {
      setShowDisableConfirm(true);
    }
  };

  const confirmDisable2FA = async () => {
    setPendingDisable(true);
    try {
      await disable2FA().unwrap();
      toast.success("2FA đã được tắt");
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Lỗi khi tắt 2FA");
    } finally {
      setPendingDisable(false);
      setShowDisableConfirm(false);
    }
  };

  const handleAddMethod = async (methodType: TwoFactorMethodType) => {
    try {
      const req: any = {
        method: methodType,
        value: "",
      };

      if (methodType === AVAILABLE_TWO_FACTOR_METHODS[0]) {
        req.value = userProfile?.email;
      } else if (methodType === AVAILABLE_TWO_FACTOR_METHODS[1]) {
        req.value = userProfile?.email || "";
      }

      const res = await add2FAMethod(req).unwrap();
      if (res.data?.qrCode) {
        setQrDialog({
          open: true,
          qrCode: res.data.qrCode,
          secret: res.data.secret,
          method: req.method,
          value: req.value,
        });
      } else if (res.data?.token) {
        setEmailDialog({
          open: true,
          token: res.data.token,
          method: req.method,
          value: req.value,
        });
      } else {
        toast.success("Đã gửi yêu cầu thêm phương thức 2FA");
        setIsAddMethodOpen(false);
        setPendingEnable(false);
        refetch();
      }
    } catch (e: any) {
      toast.error(e?.data?.message || "Lỗi khi thêm phương thức 2FA");
    }
  };

  // If user closes AddMethodDialog without adding, keep 2FA disabled
  const handleAddMethodDialogChange = (open: boolean) => {
    setIsAddMethodOpen(open);
    if (!open && pendingEnable) {
      setPendingEnable(false);
    }
  };

  const handleMethodSelection = (methodType: TwoFactorMethodType) => {
    handleAddMethod(methodType);
  };

  const getAvailableMethods = () => {
    // Check if authenticator app is already enabled
    const hasAuthenticatorApp = data?.data?.methods?.some(
      (m) => m.key === AVAILABLE_TWO_FACTOR_METHODS[0]
    );

    const existingMethodTypes = data?.data?.methods?.map((m) => m.key) || [];
    return AVAILABLE_TWO_FACTOR_METHODS.filter((methodType) => {
      // Exclude authenticator app if it's already enabled
      if (
        methodType === AVAILABLE_TWO_FACTOR_METHODS[0] &&
        hasAuthenticatorApp
      ) {
        return false;
      }
      // For other methods, exclude if they already exist
      return !existingMethodTypes.includes(methodType);
    });
  };

  // Verification handlers
  const handleVerifyQR = async (code: string) => {
    try {
      await verify2FA({
        method: qrDialog.method || "",
        code: code,
      }).unwrap();
      toast.success("Xác thực thành công!");
      setQrDialog({ open: false });
      setIsAddMethodOpen(false);
      setPendingEnable(false);
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Mã xác thực không đúng");
    }
  };

  const handleVerifyEmail = async (code: string) => {
    try {
      await verify2FA({
        method: emailDialog.method || "",
        code: code,
        token: emailDialog.token,
      }).unwrap();
      toast.success("Xác thực thành công!");
      setEmailDialog({ open: false });
      setIsAddMethodOpen(false);
      setPendingEnable(false);
      refetch();
    } catch (e: any) {
      toast.error(getOtpErrorMessage(e));
    }
  };

  if (isLoading) {
    return <div>Đang tải trạng thái 2FA...</div>;
  }

  return (
    <>
      <TwoFactorStatusCard
        is2FAEnabled={!!is2FAEnabled}
        pendingEnable={pendingEnable}
        isDisabling={isDisabling}
        onToggle={handleGlobalToggle}
      >
        <MethodList
          methods={methods}
          isAddMethodOpen={isAddMethodOpen}
          onAddMethodDialogChange={handleAddMethodDialogChange}
          onMethodSelect={handleMethodSelection}
          onRemoveMethod={handleMethodRemoval}
          availableMethods={getAvailableMethods()}
          isAdding={isAdding}
          isRemoving={isRemoving}
          sendingOtpMethod={sendingOtpMethod}
          hasAuthenticatorApp={
            !!data?.data?.methods?.some(
              (m) => m.key === AVAILABLE_TWO_FACTOR_METHODS[0]
            )
          }
        />
      </TwoFactorStatusCard>

      {/* QR Code Verification Dialog */}
      <OTPVerificationDialog
        open={qrDialog.open}
        onOpenChange={handleQrDialogChange}
        title="Thiết lập ứng dụng xác thực"
        onVerify={handleVerifyQR}
        isLoading={isVerifying}
        loadingText="Đang xác thực..."
        showQRCode={true}
        qrCode={qrDialog.qrCode}
        secret={qrDialog.secret}
        helpText="Google Authenticator, Microsoft Authenticator, Okta Verify, Authy, 1Password, Bitwarden"
      />

      {/* Email Verification Dialog */}
      <OTPVerificationDialog
        open={emailDialog.open}
        onOpenChange={handleEmailDialogChange}
        title="Nhập mã xác thực từ email"
        onVerify={handleVerifyEmail}
        isLoading={isVerifying}
        loadingText="Đang xác thực..."
      />

      {/* OTP Removal Confirmation Dialog */}
      <OTPVerificationDialog
        open={otpDialog.open}
        onOpenChange={handleOtpDialogChange}
        title={getOTPRemovalTitle(otpDialog.method)}
        onVerify={(code) => handleOTPRemoval(code, otpDialog)}
        isLoading={isRemoving}
        loadingText="Đang xóa..."
        verifyText="Xác nhận"
      />

      <ConfirmDialog
        open={showDisableConfirm}
        title="Bạn có chắc muốn tắt bảo mật hai yếu tố?"
        description="Việc tắt 2FA sẽ làm giảm mức độ bảo mật tài khoản của bạn."
        onConfirm={confirmDisable2FA}
        onCancel={handleDisableConfirmCancel}
        confirmLabel={pendingDisable ? "Đang tắt..." : "Xác nhận tắt"}
        cancelLabel="Hủy"
        loading={pendingDisable}
      />
    </>
  );
}
