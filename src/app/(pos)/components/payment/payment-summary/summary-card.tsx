import React from "react";
import { cn } from "@/lib/utils";

interface SummaryCardProps {
  title: string;
  amount: number;
  variant?: "default" | "success" | "warning" | "danger";
  icon?: React.ReactNode;
}

export default function SummaryCard({
  title,
  amount,
  variant = "default",
  icon,
}: SummaryCardProps) {
  const getVariantClasses = () => {
    switch (variant) {
      case "success":
        return "bg-green-50 border-green-200 text-green-900";
      case "warning":
        return "bg-yellow-50 border-yellow-200 text-yellow-900";
      case "danger":
        return "bg-red-50 border-red-200 text-red-900";
      default:
        return "bg-blue-50 border-blue-200 text-blue-900";
    }
  };

  return (
    <div className={cn("p-4 rounded-lg border", getVariantClasses())}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon && <span className="text-lg">{icon}</span>}
          <span className="font-medium text-sm">{title}</span>
        </div>
        <span className="font-bold text-lg">
          {amount.toLocaleString("vi-VN")} VNĐ
        </span>
      </div>
    </div>
  );
}
