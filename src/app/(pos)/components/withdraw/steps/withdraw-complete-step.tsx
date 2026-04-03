"use client";

import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

interface WithdrawCompleteStepProps {
  onConfirm: () => void;
  onBack: () => void;
  formData: {
    recipient: string;
    managementCode: string;
    amount: number;
    notes: string;
  };
}

export function WithdrawCompleteStep({
  onConfirm,
  formData,
}: WithdrawCompleteStepProps) {
  const time = new Date().toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const amount = formData.amount
    ? `${formData.amount.toLocaleString("vi-VN")} VND`
    : "0 VND";
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle className="w-16 h-16 text-green-600" />
        </div>
        <h3 className="text-lg font-medium text-green-600 mb-2">
          Rút tiền thành công
        </h3>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 space-y-3 max-w-md mx-auto">
        <div className="flex justify-center items-center gap-6">
          <span className="text-sm text-gray-600">Số tiền:</span>
          <span className="font-semibold text-lg">{amount}</span>
        </div>
        <div className="flex justify-center items-center gap-6">
          <span className="text-sm text-gray-600">Thời gian:</span>
          <span className="font-semibold">{time}</span>
        </div>
      </div>

      <div className="flex justify-center gap-4 pt-4">
        <Button
          onClick={onConfirm}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
        >
          Xác nhận
        </Button>
      </div>
    </div>
  );
}
