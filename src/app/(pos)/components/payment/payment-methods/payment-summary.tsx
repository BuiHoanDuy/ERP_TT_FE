import React from "react";
import { Calculator } from "lucide-react";

interface PaymentSummaryProps {
  totalPaid: number;
  change: number;
}

export default function PaymentSummary({
  totalPaid,
  change,
}: PaymentSummaryProps) {
  const getStatusMessage = () => {
    if (change === 0) {
      return { message: "Thanh toán hoàn tất" };
    } else if (change > 0) {
      return { message: `Tiền thừa: ${change.toLocaleString("vi-VN")} VNĐ` };
    } else {
      return {
        message: `Còn thiếu: ${Math.abs(change).toLocaleString("vi-VN")} VNĐ`,
      };
    }
  };

  const status = getStatusMessage();

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between p-2 bg-muted rounded-lg">
        <div className="flex items-center gap-2 min-w-0">
          <Calculator className="h-3 w-3 text-muted-foreground flex-shrink-0" />
          <span className="font-medium text-[11px]">Tổng tiền thanh toán:</span>
        </div>
        <div className="font-bold text-sm text-right flex-shrink-0">
          {totalPaid.toLocaleString("vi-VN")} VNĐ
        </div>
      </div>

      {change !== 0 && (
        <div className="flex items-center justify-between p-2 bg-muted rounded-lg">
          <span className="font-medium text-[11px]">Tiền thừa/thiếu:</span>
          <div className="font-bold text-sm text-right flex-shrink-0">
            {change > 0 ? "+" : ""}
            {change.toLocaleString("vi-VN")} VNĐ
          </div>
        </div>
      )}

      <div className="text-center p-2 rounded-lg bg-muted">
        <span className="font-medium text-[11px]">{status.message}</span>
      </div>
    </div>
  );
}
