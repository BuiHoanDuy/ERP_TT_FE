"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import OTPInput from "@/features/auth/components/OTPInput";

interface OTPVerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  onVerify: (code: string) => Promise<void>;
  isLoading?: boolean;
  loadingText?: string;
  verifyText?: string;
  showQRCode?: boolean;
  qrCode?: string;
  secret?: string;
  helpText?: string;
  qrInstructions?: string;
  inputInstructions?: string;
}

export function OTPVerificationDialog({
  open,
  onOpenChange,
  title,
  onVerify,
  isLoading = false,
  loadingText = "Đang xác thực...",
  verifyText = "Xác thực",
  showQRCode = false,
  qrCode,
  secret,
  helpText,
  qrInstructions = "Mở ứng dụng xác thực và quét mã QR bên dưới",
  inputInstructions = "Nhập mã 6 số từ ứng dụng xác thực của bạn",
}: OTPVerificationDialogProps) {
  const [codeInput, setCodeInput] = useState("");

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen);
    if (!newOpen) {
      setCodeInput("");
    }
  };

  const handleVerify = async () => {
    await onVerify(codeInput);
    setCodeInput("");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={showQRCode ? "" : "max-w-xl"}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {showQRCode && qrCode && (
          <div className="flex flex-col items-center gap-4">
            {/* Help Information */}
            {helpText && (
              <div className="w-full p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">
                  Ứng dụng xác thực phổ biến:
                </h4>
                <p className="text-sm text-blue-800">{helpText}</p>
              </div>
            )}

            <div className="text-center">
              <h4 className="font-medium mb-2">Bước 1: Quét mã QR</h4>
              <p className="text-sm text-gray-600 mb-3">{qrInstructions}</p>
              <img
                src={qrCode}
                alt="QR Code"
                className="w-40 h-40 mx-auto border rounded-lg"
              />
              {secret && (
                <div className="mt-2 text-xs text-gray-500">
                  <strong>Secret:</strong> {secret}
                </div>
              )}
            </div>

            <div className="text-center w-full">
              <h4 className="font-medium mb-2">Bước 2: Nhập mã xác thực</h4>
              <p className="text-sm text-gray-600 mb-3">{inputInstructions}</p>
              <OTPInput
                value={codeInput}
                onChange={setCodeInput}
                length={6}
                autoFocus
                hasError={false}
                name="otp-verification"
              />
              <Button
                onClick={handleVerify}
                disabled={!codeInput || isLoading}
                className="mt-3"
              >
                {isLoading ? (
                  <span className="animate-spin mr-2">⏳</span>
                ) : null}
                {isLoading ? loadingText : verifyText}
              </Button>
            </div>
          </div>
        )}

        {!showQRCode && (
          <div className="flex flex-col items-center gap-2">
            <OTPInput
              value={codeInput}
              onChange={setCodeInput}
              length={6}
              autoFocus
              hasError={false}
              name="otp-verification"
            />
            <Button onClick={handleVerify} disabled={!codeInput || isLoading}>
              {isLoading ? <span className="animate-spin mr-2">⏳</span> : null}
              {isLoading ? loadingText : verifyText}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
