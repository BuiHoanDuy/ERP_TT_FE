"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useRef, useState } from "react";
import { twoFactorApi } from "@/store/features/twoFactor/twoFactorApi";
import { toast } from "sonner";

interface OtpConfirmationStepProps {
  onNext: () => void;
  onBack: () => void;
  title?: string;
  description?: string;
  employeeCode: string;
}

export function OtpConfirmationStep({
  onNext,
  onBack,
  title = "Xác nhận OTP",
  description = "Vui lòng liên hệ với quản lý của bạn để nhận mã OTP",
  employeeCode,
}: OtpConfirmationStepProps) {
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [token, setToken] = useState<string>("");
  const hasRequestedRef = useRef(false);
  const [resendCountdown, setResendCountdown] = useState<number>(0);

  const [sendOtp, { isLoading: isSending }] =
    twoFactorApi.useSendOtpByEmployeeCodeMutation();
  const [verifyOtp, { isLoading: isVerifying }] =
    twoFactorApi.useVerifyOtpByEmployeeCodeMutation();

  useEffect(() => {
    const doSend = async () => {
      try {
        const res = await sendOtp({ employeeCode }).unwrap();
        const t = res?.data?.token || "";
        setToken(t);
        toast.success("Đã gửi mã OTP qua email");
        setResendCountdown(120);
      } catch (err: any) {
        const msg =
          err?.data?.message || err?.error?.data?.message || "Gửi OTP thất bại";
        toast.error(msg);
      }
    };
    if (employeeCode && !hasRequestedRef.current) {
      hasRequestedRef.current = true;
      void doSend();
    }
  }, [employeeCode, sendOtp]);

  // Countdown timer for resend
  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setInterval(() => {
      setResendCountdown((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCountdown]);

  const handleResend = async () => {
    try {
      const res = await sendOtp({ employeeCode }).unwrap();
      const t = res?.data?.token || "";
      setToken(t);
      toast.success("Đã gửi lại mã OTP");
      setResendCountdown(90);
    } catch (err: any) {
      const msg =
        err?.data?.message ||
        err?.error?.data?.message ||
        "Gửi lại OTP thất bại";
      toast.error(msg);
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) return;
    try {
      await verifyOtp({ employeeCode, emailOtp: code, token }).unwrap();
      toast.success("Xác thực OTP thành công");
      onNext();
    } catch (err: any) {
      toast.error("Xác thực OTP thất bại");
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single character

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-medium mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>

      {/* OTP Input Fields */}
      <div className="flex justify-center gap-3">
        {otp.map((digit, index) => (
          <Input
            key={index}
            id={`otp-${index}`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            onChange={(e) => handleOtpChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className="w-12 h-12 text-center text-lg font-semibold border-2 focus:border-blue-500"
          />
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex items-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Quay lại
        </Button>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={handleResend}
            disabled={!employeeCode || isSending || resendCountdown > 0}
          >
            {resendCountdown > 0
              ? `Gửi lại mã (${resendCountdown}s)`
              : "Gửi lại mã"}
          </Button>
          <Button
            onClick={handleVerify}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
            disabled={otp.some((digit) => !digit) || isSending || isVerifying}
          >
            Tiếp theo
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
}
