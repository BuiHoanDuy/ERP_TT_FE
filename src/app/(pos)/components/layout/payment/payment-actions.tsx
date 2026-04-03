"use client";
import React from "react";
import { usePosCart } from "@/app/(pos)/hooks";
import { useCustomerId } from "@/app/(pos)/hooks/payment/use-customer-id";
import { useGetCustomerPointsQuery } from "@/store/features/customer/customerApi";
import { useOrderCompletedBus } from "@/app/(pos)/hooks/bus/use-order-completed-bus";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useActivePayments } from "@/app/(pos)/store/use-pos-ui-store";
import { useRegisterShortcut } from "@/app/(pos)/hooks/use-pos-shortcuts";
import { PAYMENT_LABELS } from "@/app/(pos)/constants/pos-constants";
import { useGetPayTypeQuery } from "@/store/features/code/codeApi";

interface PaymentActionsProps {
  onPayment: () => void;
  onOpenPaymentModal: () => void;
  confirmPaymentOpen: boolean;
  onConfirmPayment: () => void;
  onCancelPayment: () => void;
  finalTotal: number;
  customerAmount?: number;
  change?: number;
  selectedPaymentMethod?: string;
  payments?: { method: string; amount: number }[];
  voucherId?: string;
}

export default function PaymentActions({
  onPayment,
  onOpenPaymentModal,
  confirmPaymentOpen,
  onConfirmPayment,
  onCancelPayment,
  finalTotal,
  customerAmount,
  change,
  selectedPaymentMethod,
  payments,
}: PaymentActionsProps) {
  const {} = usePosCart();
  const { data: payTypesRes } = useGetPayTypeQuery();
  const codeToDisplayAs = React.useMemo(() => {
    const map: Record<string, string> = {};
    if (Array.isArray(payTypesRes?.data)) {
      (payTypesRes?.data as any[]).forEach((m: any) => {
        if (m?.Code) map[String(m.Code)] = m?.DisplayAs || m?.Value || m?.Code;
      });
    }
    return map;
  }, [payTypesRes]);
  const { getGlobalCustomerId } = useCustomerId();
  const customerId = getGlobalCustomerId();
  const { refetch: refetchPoints } = useGetCustomerPointsQuery(
    customerId as any,
    { skip: !customerId }
  );
  useOrderCompletedBus((id?: string) => {
    if (!customerId || !id || id === customerId) {
      refetchPoints?.();
    }
  });
  const storePayments = useActivePayments();
  const effectivePayments =
    Array.isArray(payments) && payments.length > 0
      ? payments
      : Array.isArray(storePayments) && storePayments.length > 0
        ? storePayments
        : undefined;
  const liveCustomerAmount = customerAmount || 0;
  const liveFinalTotal = finalTotal;

  const calculateTotalPaid = React.useCallback(
    (
      list: { method: string; amount: number }[] | undefined,
      fallback: number
    ) => {
      return Array.isArray(list) && list.length > 0
        ? list.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
        : fallback;
    },
    []
  );
  const totalPaid = React.useMemo(
    () => calculateTotalPaid(effectivePayments, liveCustomerAmount),
    [calculateTotalPaid, effectivePayments, liveCustomerAmount]
  );
  const computedChange = React.useMemo(
    () =>
      Array.isArray(effectivePayments)
        ? Math.max(totalPaid - liveFinalTotal, 0)
        : change || 0,
    [effectivePayments, totalPaid, liveFinalTotal, change]
  );
  const canPay = liveFinalTotal > 0 && totalPaid >= liveFinalTotal;

  useRegisterShortcut(
    "F1",
    () => {
      if (canPay) onPayment();
    },
    [canPay, onPayment]
  );
  useRegisterShortcut("F7", () => onOpenPaymentModal(), [onOpenPaymentModal]);

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center mt-auto min-w-0">
        <Button
          variant="secondary"
          size="default"
          className="flex-1 text-sm whitespace-normal px-4"
          onClick={onOpenPaymentModal}
        >
          Đổi hình thức thanh toán (F7)
        </Button>
        <Button
          variant="default"
          size="default"
          className="flex-1 text-sm font-semibold whitespace-normal px-4"
          onClick={() => onPayment()}
          disabled={!canPay}
        >
          THANH TOÁN (F1)
        </Button>
      </div>

      {/* Payment Confirmation Modal */}
      <ConfirmDialog
        open={confirmPaymentOpen}
        title="Xác nhận thanh toán"
        className="hover:cursor-pointer"
        description={
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Tổng tiền:</span>
              <span className="font-medium">
                {liveFinalTotal.toLocaleString("vi-VN")} ₫
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tiền khách đưa:</span>
              <span className="font-medium">
                {totalPaid.toLocaleString("vi-VN")} ₫
              </span>
            </div>
            {computedChange > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Tiền thừa:</span>
                <span className="font-medium">
                  {computedChange.toLocaleString("vi-VN")} ₫
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Hình thức:</span>
              {Array.isArray(effectivePayments) &&
              effectivePayments.length > 0 ? (
                <div className="text-right">
                  {effectivePayments.map((p, idx) => (
                    <div key={`${p.method}-${idx}`} className="capitalize">
                      {codeToDisplayAs[p.method] ||
                        PAYMENT_LABELS[p.method] ||
                        p.method}
                      :{" "}
                      <span className="font-medium">
                        {Number(p.amount).toLocaleString("vi-VN")} ₫
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="font-medium capitalize">
                  {(() => {
                    const code = selectedPaymentMethod || "";
                    if (!code) return "Tiền mặt";
                    return (
                      codeToDisplayAs[code] ||
                      PAYMENT_LABELS[code] ||
                      PAYMENT_LABELS[
                        code.charAt(0).toUpperCase() +
                          code.slice(1).toLowerCase()
                      ] ||
                      code
                    );
                  })()}
                </span>
              )}
            </div>
          </div>
        }
        onConfirm={() => {
          onConfirmPayment();
          setTimeout(() => refetchPoints?.(), 500);
        }}
        onCancel={onCancelPayment}
        confirmLabel="Xác nhận thanh toán"
        cancelLabel="Hủy"
      />
    </>
  );
}
