import React from "react";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";

interface PaymentActionsProps {
  totalPaid: number;
  change: number;
  onClose: () => void;
  onSave: () => void;
}

export default function PaymentActions({
  totalPaid,
  change,
  onClose,
  onSave,
}: PaymentActionsProps) {
  const getStatusMessage = () => {
    if (totalPaid === 0) {
      return { message: "Vui lòng thêm ít nhất một khoản thanh toán" };
    } else if (change === 0) {
      return { message: "Thanh toán hoàn tất - có thể lưu" };
    } else if (change > 0) {
      return { message: "Tiền thừa sẽ được hoàn lại cho khách" };
    } else {
      return { message: "Khách còn nợ, có thể lưu để theo dõi" };
    }
  };

  const status = getStatusMessage();
  const isSaveDisabled = totalPaid === 0;

  return (
    <div className="space-y-2">
      {/* Status Message */}
      <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
        <Info className="h-4 w-4" />
        <span className="text-xs">{status.message}</span>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onClose}>
          Thoát
        </Button>
        <Button size="sm" onClick={onSave} disabled={isSaveDisabled}>
          Lưu
        </Button>
      </div>
    </div>
  );
}
