"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { calculateQuickCashButtons } from "@/app/(pos)/utils/calculations/quick-cash-calculator";

interface QuickCashGridProps {
  totalAmount: number;
  onAmountSelect?: (amount: number) => void;
}

export function QuickCashGrid({
  totalAmount,
  onAmountSelect,
}: QuickCashGridProps) {
  const { buttons, hasAmount } = calculateQuickCashButtons(totalAmount);

  const handleAmountClick = (amountStr: string) => {
    if (!hasAmount || amountStr === "—") {
      return;
    }

    const amount = parseInt(amountStr.replace(/\./g, ""));
    onAmountSelect?.(amount);
  };

  return (
    <div className="mt-2 mb-2 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
      {buttons.map((amount, index) => (
        <Button
          key={`${amount}-${index}`}
          variant="secondary"
          className={`h-8 text-xs sm:h-9 sm:text-sm ${
            !hasAmount || amount === "—"
              ? "opacity-50 cursor-not-allowed"
              : "hover:bg-secondary/80"
          }`}
          onClick={() => handleAmountClick(amount)}
        >
          {amount === "—" ? "—" : `${amount} ₫`}
        </Button>
      ))}
    </div>
  );
}
