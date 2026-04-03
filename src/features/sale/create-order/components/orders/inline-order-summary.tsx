"use client";

import React from "react";

type InlineOrderSummaryProps = {
  total: number;
  discountPromo?: number;
  discountVoucher?: number;
  pointsUsed?: number;
  remaining?: number;
};

const InlineOrderSummary: React.FC<InlineOrderSummaryProps> = ({
  total,
  discountPromo = 5000,
  discountVoucher = 5000,
  pointsUsed = 0,
  remaining,
}) => {
  const remainingValue = typeof remaining === "number" ? remaining : total;
  return (
    <div className="px-3 py-4 border-t bg-white">
      <div className="w-full flex justify-end">
        <div className="w-full md:w-[360px] text-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium">TỔNG CỘNG</span>
            <span className="tabular-nums">{total.toLocaleString()} VND</span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground">
            <span>GIẢM GIÁ TỪ KM</span>
            <span className="tabular-nums">
              {discountPromo.toLocaleString()} VND
            </span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground">
            <span>GIẢM GIÁ TỪ VOUCHER</span>
            <span className="tabular-nums">
              {discountVoucher.toLocaleString()} VND
            </span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground">
            <span>ĐIỂM TÍCH LUỸ</span>
            <span className="tabular-nums">{pointsUsed} ĐIỂM</span>
          </div>
          <div className="border-t pt-3 mt-3" />
          <div className="flex items-center justify-between text-base font-semibold">
            <span>CÒN LẠI</span>

            <span className="tabular-nums">
              {remainingValue.toLocaleString()} VND
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InlineOrderSummary;
