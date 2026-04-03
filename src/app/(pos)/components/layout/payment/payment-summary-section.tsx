"use client";
import React from "react";
import { Separator } from "@/components/ui/separator";
import { PaymentSummary } from "../../payment/payment-summary";
import { QuickCashGrid } from "../../payment/quick-cash-grid";
import PaymentSection from "./payment-section";

interface PaymentSummarySectionProps {
  customerAmount: number;
  setCustomerAmount: (amount: number) => void;
  selectedPaymentMethod: string;
  setSelectedPaymentMethod: (method: string) => void;
  onOpenPaymentModal: () => void;
  finalTotal: number;
  change: number;
  points: number;
  onCancelRedeem?: (points: number) => void;
}

export default function PaymentSummarySection({
  customerAmount,
  setCustomerAmount,
  selectedPaymentMethod,
  setSelectedPaymentMethod,
  onOpenPaymentModal,
  finalTotal,
  change,
  points,
  onCancelRedeem,
}: PaymentSummarySectionProps) {
  const [dynamicFinalTotal, setDynamicFinalTotal] = React.useState(finalTotal);
  return (
    <>
      <Separator className="my-3" />

      {/* Payment summary */}
      <PaymentSummary
        onFinalTotalChange={setDynamicFinalTotal}
        onCancelRedeem={onCancelRedeem}
      />

      <Separator className="my-3" />

      {/* Customer payment */}
      <PaymentSection
        selectedPaymentMethod={selectedPaymentMethod}
        onPaymentMethodChange={setSelectedPaymentMethod}
        onOpenPaymentModal={onOpenPaymentModal}
        customerAmount={customerAmount}
        onCustomerAmountChange={setCustomerAmount}
      />

      {/* Quick cash buttons */}
      <QuickCashGrid
        totalAmount={dynamicFinalTotal}
        onAmountSelect={setCustomerAmount}
      />

      <div className="mt-3 mb-2 space-y-2 text-sm">
        <SummaryRow
          label="Tiền thừa trả khách"
          value={change > 0 ? `${change.toLocaleString("vi-VN")} ₫` : "0 ₫"}
        />
        <SummaryRow
          label="Điểm nhận"
          value={
            points > 0 ? `${points.toLocaleString("vi-VN")} điểm` : "0 điểm"
          }
        />
      </div>
    </>
  );
}

const SummaryRow = React.memo(function SummaryRow({
  label,
  value,
  strong,
  hint,
}: {
  label: string;
  value: string | React.ReactNode;
  strong?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="text-muted-foreground">
        {label}
        {hint && (
          <span className="ml-2 text-xs italic text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
      <div className={strong ? "font-semibold" : ""}>{value}</div>
    </div>
  );
});
