import React from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type OrderDiscount = {
  id: string;
  title: string;
  description?: string;
  endDate?: string;
  minOrderAmount?: number;
};

interface DiscountItemProps {
  discount: OrderDiscount;
  isSelected: boolean;
  isDisabled: boolean;
  currentOrderTotal: number;
  onSelect: (discount: OrderDiscount) => void;
}

export default function DiscountItem({
  discount,
  isSelected,
  isDisabled,
  onSelect,
}: DiscountItemProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors",
        isSelected && "border-blue-500 ring-2 ring-blue-200 bg-blue-50",
        isDisabled && "opacity-50 cursor-not-allowed",
        !isDisabled && !isSelected && "hover:border-gray-300"
      )}
      onClick={() => !isDisabled && onSelect(discount)}
    >
      {/* Logo */}
      <div className="h-10 w-10 rounded bg-green-500 flex items-center justify-center flex-shrink-0">
        <span className="text-xs font-medium text-white">Hoàn Duy Webiste</span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm">{discount.title}</div>
        <div className="text-xs text-muted-foreground">
          {discount.description}
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          Hết hạn: {discount.endDate}
        </div>
        {isDisabled && (
          <div className="text-xs text-red-500 mt-1">
            Cần đơn hàng tối thiểu{" "}
            {discount.minOrderAmount?.toLocaleString("vi-VN")} VNĐ
          </div>
        )}
      </div>

      {/* Info Icon */}
      <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
        <Info className="h-4 w-4 text-muted-foreground" />
      </div>
    </div>
  );
}
