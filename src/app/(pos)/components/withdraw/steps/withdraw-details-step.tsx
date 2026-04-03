"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useGetLastClosedAmountQuery } from "@/store/features/pos/session/posSessionApi";
import MoneyInput from "@/components/ui/money-input";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface WithdrawDetailsStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: {
    recipient: string;
    managementCode: string;
    amount: number;
    notes: string;
  };
  onFormDataChange: (
    data: Partial<WithdrawDetailsStepProps["formData"]>
  ) => void;
}

export function WithdrawDetailsStep({
  onNext,
  onBack,
  formData,
  onFormDataChange,
}: WithdrawDetailsStepProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const withdrawTime = new Date().toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const posId =
    typeof window !== "undefined"
      ? localStorage.getItem("posId") || "1000000001"
      : "";
  const { data: lastClosed } = useGetLastClosedAmountQuery({ posId });
  const remaining = lastClosed?.data?.remaining ?? 0;
  const remainingAfter = Math.max(remaining - (formData.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="recipient" className="text-sm font-medium">
            Người nhận:
          </Label>
          <Input
            id="recipient"
            value={formData.recipient}
            readOnly
            className="bg-gray-50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="managementCode" className="text-sm font-medium">
            Mã quản lý:
          </Label>
          <Input
            id="managementCode"
            value={formData.managementCode}
            readOnly
            className="bg-gray-50"
          />
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-sm text-gray-600">
          Tiền còn trong két:{" "}
          <span className="font-semibold text-gray-900">
            {remaining.toLocaleString("vi-VN")} VND
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="amount" className="text-sm font-medium">
            Số tiền muốn rút:
          </Label>
          <div className="grid gap-2 sm:grid-cols-[1fr_100px]">
            <MoneyInput
              value={formData.amount}
              onValueChange={(value: number) =>
                onFormDataChange({ amount: value })
              }
              placeholder="Nhập số tiền"
            />
            <Input value="VND" readOnly className="text-center bg-gray-50" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="withdrawTime" className="text-sm font-medium">
            Thời gian rút tiền:
          </Label>
          <Input
            id="withdrawTime"
            value={withdrawTime}
            readOnly
            className="bg-gray-50"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="note" className="text-sm font-medium">
          Ghi chú rút tiền:
        </Label>
        <Textarea
          id="note"
          placeholder="Nhập ghi chú rút tiền"
          rows={3}
          value={formData.notes}
          onChange={(e) => onFormDataChange({ notes: e.target.value })}
        />
      </div>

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
        <Button
          onClick={() => setConfirmOpen(true)}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
          disabled={!formData.amount || formData.amount > remaining}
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

      <ConfirmDialog
        open={confirmOpen}
        title="Xác nhận rút tiền"
        description={
          `Bạn xác nhận rút ${Number(formData.amount || 0).toLocaleString("vi-VN")} VNĐ. ` +
          `Số tiền dư còn lại là ${Number(remainingAfter).toLocaleString("vi-VN")} VNĐ sẽ được cộng vào ca làm việc tiếp theo.`
        }
        onConfirm={() => {
          setConfirmOpen(false);
          onNext();
        }}
        onCancel={() => setConfirmOpen(false)}
        confirmLabel="Xác nhận"
        cancelLabel="Hủy"
      />
    </div>
  );
}
