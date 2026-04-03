"use client";

import React from "react";

type PaymentSummaryStripProps = {
  total: number;
  paid: number;
  remaining: number;
};

const PaymentSummaryStrip: React.FC<PaymentSummaryStripProps> = ({
  total,
  paid,
  remaining,
}) => {
  const progressPercent = Math.min((paid / Math.max(total, 1)) * 100, 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
      <div className="rounded-md border p-3">
        <div className="text-xs text-muted-foreground">Khách phải trả</div>
        <div className="font-semibold text-base">
          {total.toLocaleString()} VND
        </div>
      </div>
      <div className="rounded-md border p-3">
        <div className="text-xs text-muted-foreground">Đã thanh toán</div>
        <div className="font-semibold text-base">
          {paid.toLocaleString()} VND
        </div>
      </div>
      <div className="rounded-md border p-3">
        <div className="text-xs text-muted-foreground">Còn phải thu</div>
        <div className="font-semibold text-base">
          {remaining.toLocaleString()} VND
        </div>
      </div>
      <div className="rounded-md border p-3">
        <div className="text-xs text-muted-foreground">Tiến độ thanh toán</div>
        <div className="w-full h-2 bg-gray-100 rounded mt-2">
          <div
            className="h-2 bg-primary rounded"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default PaymentSummaryStrip;
