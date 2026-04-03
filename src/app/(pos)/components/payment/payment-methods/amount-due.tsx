import React from "react";
import { Tag } from "lucide-react";

interface AmountDueProps {
  totalAmount: number;
}

export default function AmountDue({ totalAmount }: AmountDueProps) {
  return (
    <div className="flex items-center justify-between p-2 bg-muted rounded-lg border">
      <div className="flex items-center gap-2 min-w-0">
        <Tag className="h-3 w-3 flex-shrink-0" />
        <span className="font-medium text-[11px]">Khách phải trả:</span>
      </div>
      <div className="text-base font-bold text-right flex-shrink-0">
        {totalAmount.toLocaleString("vi-VN")} VNĐ
      </div>
    </div>
  );
}
