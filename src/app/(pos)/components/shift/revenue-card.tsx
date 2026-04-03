"use client";

import React from "react";
import { CollapsibleSection } from "./collapsible-section";
import { RevenueBreakdown, CashSummary, CashReconciliation } from "../../types";

interface RevenueCardProps {
  revenue: RevenueBreakdown;
  cashSummary: CashSummary;
  reconciliation: CashReconciliation;
  className?: string;
}

export function RevenueCard({
  revenue,
  cashSummary,
  reconciliation,
  className,
}: RevenueCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  return (
    <div className={`space-y-3 ${className || ""}`}>
      {/* Revenue Breakdown */}
      <CollapsibleSection title="DOANH THU HỆ THỐNG" showSeparator={true}>
        <div className="space-y-2">
          <div className="text-sm">
            <span className="font-medium text-gray-600">Tiền mặt:</span>
            <span className="font-semibold text-gray-800 ml-2">
              {formatCurrency(revenue.cash)}
            </span>
          </div>

          <div className="text-sm">
            <span className="font-medium text-gray-600">Ví điện tử:</span>
          </div>

          <div className="ml-4 space-y-1">
            <div className="text-sm">
              <span className="font-medium text-gray-600">Thẻ:</span>
              <span className="font-semibold text-gray-800 ml-2">
                {formatCurrency(revenue.electronicWallet.card)}
              </span>
            </div>

            <div className="text-sm">
              <span className="font-medium text-gray-600">QR Pay:</span>
              <span className="font-semibold text-gray-800 ml-2">
                {formatCurrency(revenue.electronicWallet.qrPay)}
              </span>
            </div>
          </div>

          <div className="text-sm">
            <span className="font-medium text-gray-600">Khác:</span>
            <span className="font-semibold text-gray-800 ml-2">
              {formatCurrency(revenue.other)}
            </span>
          </div>

          <div className="text-sm pt-2 border-t border-gray-200">
            <span className="font-medium text-gray-600">Tổng cộng:</span>
            <span className="font-semibold text-gray-800 ml-2">
              {formatCurrency(revenue.total)}
            </span>
          </div>
        </div>
      </CollapsibleSection>

      {/* Cash Summary */}
      <CollapsibleSection title="TIỀN MẶT" showSeparator={true}>
        <div className="space-y-2">
          <div className="text-sm">
            <span className="font-medium text-gray-600">
              Tổng kết tiền mặt đầu ca:
            </span>
            <span className="font-semibold text-gray-800 ml-2">
              {formatCurrency(cashSummary.startOfShift)}
            </span>
          </div>

          <div className="text-sm">
            <span className="font-medium text-gray-600">
              Tổng kết tiền mặt cuối ca:
            </span>
            <span className="font-semibold text-gray-800 ml-2">
              {formatCurrency(cashSummary.endOfShift)}
            </span>
          </div>
        </div>
      </CollapsibleSection>

      {/* Cash Reconciliation */}
      <CollapsibleSection title="ĐỐI CHIẾU">
        <div className="space-y-2">
          <div className="text-sm">
            <span className="font-medium text-gray-600">
              Tiền mặt cuối ca (Hệ thống):
            </span>
            <span className="font-semibold text-gray-800 ml-2">
              {formatCurrency(reconciliation.systemCash)}
            </span>
          </div>

          <div className="text-sm">
            <span className="font-medium text-gray-600">
              Tiền mặt cuối ca (Thực tế):
            </span>
            <span className="font-semibold text-gray-800 ml-2">
              {formatCurrency(reconciliation.actualCash)}
            </span>
          </div>

          <div className="text-sm">
            <span className="font-medium text-gray-600">Chênh lệch:</span>
            <span
              className={`font-semibold ml-2 ${
                reconciliation.difference === 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {formatCurrency(reconciliation.difference)}
            </span>
          </div>
        </div>
      </CollapsibleSection>
    </div>
  );
}
