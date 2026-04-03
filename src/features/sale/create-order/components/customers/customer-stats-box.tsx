"use client";

import React from "react";

type Stats = {
  debt?: number;
  loyaltyPoints?: number;
  totalSpent?: number;
  returnCount?: number;
  failedDeliveries?: number;
};

type CustomerStatsBoxProps = {
  stats?: Stats;
};

const CustomerStatsBox: React.FC<CustomerStatsBoxProps> = ({ stats }) => {
  return (
    <div className="rounded-lg border border-gray-300 border-dotted  p-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-gray-600">Nợ phải thu</span>
          <span className="text-[13px] font-medium tabular-nums text-red-500">
            {stats?.debt ?? 0}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-gray-600">Điểm tích luỹ</span>
          <span className="text-[13px] font-medium tabular-nums">
            {stats?.loyaltyPoints ?? 0}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-gray-600">
            Tổng chi tiêu (x đơn)
          </span>
          <span className="text-[13px] font-medium tabular-nums">
            {stats?.totalSpent ?? 0}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-gray-600">Trả hàng (x đơn)</span>
          <span className="text-[13px] font-medium tabular-nums">
            {stats?.returnCount ?? 0}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-gray-600">
            Giao hàng thất bại (x đơn)
          </span>
          <span className="text-[13px] font-medium tabular-nums">
            {stats?.failedDeliveries ?? 0}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CustomerStatsBox;
