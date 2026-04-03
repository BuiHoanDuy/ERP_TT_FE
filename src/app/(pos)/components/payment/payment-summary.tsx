"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useCartSummary } from "@/app/(pos)/hooks/cart/use-cart-summary";
import { usePaymentCalculationsMemoized } from "@/app/(pos)/hooks/payment/use-payment-calculations-memoized";
import { useRedeemPointsBus } from "@/app/(pos)/hooks/bus/use-redeem-points-bus";
import { usePosCart } from "@/app/(pos)/hooks";
import OrderDiscountDialog from "./order-voucher-dialog";
import type { PosVoucher } from "@/app/(pos)/types/voucher";

export function PaymentSummary({
  onFinalTotalChange,
  onCancelRedeem,
}: {
  onFinalTotalChange?: (val: number) => void;
  onCancelRedeem?: (points: number) => void;
}) {
  const [discountDialogOpen, setDiscountDialogOpen] = useState(false);
  const [appliedVoucher, setAppliedVoucher] = useState<PosVoucher | null>(null);

  const { summary, orderDiscount } = useCartSummary();
  const { finalTotal, pointsAmount } = usePaymentCalculationsMemoized(
    summary.subtotal,
    orderDiscount
  );
  const { pointsUsed, cancelRedeem } = useRedeemPointsBus();
  const { state, dispatch } = usePosCart();

  useEffect(() => {
    onFinalTotalChange?.(finalTotal);
  }, [finalTotal, onFinalTotalChange]);

  const handleCancelRedeem = () => {
    if (pointsUsed > 0) {
      cancelRedeem();
      onCancelRedeem?.(pointsUsed);
    }
  };

  const handleApplyOrderDiscount = (voucher: PosVoucher) => {
    const orderTotal = summary.subtotal;
    const rawAmount =
      voucher.discountType === "PERCENTAGE"
        ? Math.round((orderTotal * voucher.discountValue) / 100)
        : voucher.discountValue;
    const amount = Math.max(0, Math.min(rawAmount, orderTotal));
    dispatch({ type: "SET_ORDER_DISCOUNT", payload: amount });
    dispatch({ type: "SET_VOUCHER_ID", payload: voucher.id });
    setAppliedVoucher(voucher);
    setDiscountDialogOpen(false);
  };

  const handleRemoveVoucher = () => {
    dispatch({ type: "SET_ORDER_DISCOUNT", payload: 0 });
    dispatch({ type: "SET_VOUCHER_ID", payload: undefined });
    setAppliedVoucher(null);
  };

  return (
    <div className="space-y-3 text-sm">
      <SummaryRow
        label={`Tổng tiền (${state.items.length} sản phẩm)`}
        value={`${summary.subtotal.toLocaleString("vi-VN")} ₫`}
      />
      <SummaryRow
        label="Giảm giá đơn hàng"
        value={
          orderDiscount > 0 ? (
            <div className="flex items-center gap-2 min-w-0">
              {appliedVoucher?.code && (
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary whitespace-nowrap">
                  {appliedVoucher.code}
                </span>
              )}
              <span className="font-medium text-red-600 whitespace-nowrap">
                {orderDiscount.toLocaleString("vi-VN")} ₫
              </span>
              <button
                type="button"
                className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-700 hover:bg-red-200 transition-colors flex-shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveVoucher();
                }}
                title="Hủy voucher"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <span className="text-primary font-medium italic">
              Chọn voucher
            </span>
          )
        }
        hint={undefined}
        onClick={() => setDiscountDialogOpen(true)}
        clickable
      />
      <SummaryRow
        label={
          pointsUsed > 0
            ? `Thanh toán bằng điểm (${pointsUsed} điểm)`
            : "Thanh toán bằng điểm"
        }
        value={
          pointsAmount > 0 ? (
            <span className="flex items-center gap-2">
              <span className="text-red-600 whitespace-nowrap">
                - {pointsAmount.toLocaleString("vi-VN")} ₫
              </span>
              <button
                type="button"
                className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-700 hover:bg-red-200 transition-colors flex-shrink-0"
                onClick={handleCancelRedeem}
                title="Hủy đổi điểm"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ) : (
            "0 ₫"
          )
        }
      />
      <SummaryRow
        label="Tổng đơn hàng"
        value={`${finalTotal.toLocaleString("vi-VN")} ₫`}
        strong
      />
      <SummaryRow
        label="Khách hàng phải trả"
        value={`${finalTotal.toLocaleString("vi-VN")} ₫`}
        strong
      />

      <OrderDiscountDialog
        open={discountDialogOpen}
        onOpenChange={setDiscountDialogOpen}
        onApplyDiscount={handleApplyOrderDiscount}
        currentOrderTotal={summary.subtotal}
        currentVoucherId={appliedVoucher?.id}
      />
    </div>
  );
}

const SummaryRow = React.memo(function SummaryRow({
  label,
  value,
  strong,
  hint,
  onClick,
  clickable,
}: {
  label: string;
  value: string | React.ReactNode;
  strong?: boolean;
  hint?: string;
  onClick?: () => void;
  clickable?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2 ${clickable ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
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
