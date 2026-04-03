import React from "react";
import { User, Phone } from "lucide-react";

interface CustomerInfoProps {
  customerName: string;
  customerPhone: string;
  debt: number;
}

export default function CustomerInfo({
  customerName,
  customerPhone,
  debt,
}: CustomerInfoProps) {
  return (
    <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
      <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
        <User className="h-3 w-3 text-primary-foreground" />
      </div>
      <div className="flex-1">
        <div className="font-medium text-xs">{customerName}</div>
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <Phone className="h-3 w-3" />
          {customerPhone}
        </div>
      </div>
      {debt > 0 && (
        <div className="text-xs text-destructive font-medium">
          Nợ: {debt.toLocaleString("vi-VN")} VNĐ
        </div>
      )}
    </div>
  );
}
