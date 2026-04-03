"use client";
import { useMemo } from "react";
import { usePosCart } from "@/app/(pos)/hooks";
import { calculateCartSummary } from "@/app/(pos)/utils/calculations/pos-calculations";
import { useRedeemPointsBus } from "@/app/(pos)/hooks/bus/use-redeem-points-bus";
import { usePaymentCalculations } from "./use-payment-calculations";
import { POS_CONFIG } from "@/app/(pos)/constants/pos-constants";
import {
  useActiveCustomerAmount,
  usePosUiStore,
} from "@/app/(pos)/store/use-pos-ui-store";
import { usePaymentStates } from "./use-payment-states";
import { useDeliveryStates } from "./use-delivery-states";
import { usePaymentActions } from "./use-payment-actions";
import { toast } from "sonner";
import { useShiftData } from "@/app/(pos)/hooks/shift/useShiftData";

export function usePaymentLogic() {
  const { state } = usePosCart();
  const { activeShift } = useShiftData();

  const customerAmount = useActiveCustomerAmount();
  const setCustomerAmount = usePosUiStore((s) => s.setCustomerAmount);
  const paymentStates = usePaymentStates();
  const deliveryStates = useDeliveryStates();
  const { handleConfirmPayment, isCheckingOut } = usePaymentActions();

  const { items, orderDiscount } = state;
  const summary = useMemo(() => calculateCartSummary(items), [items]);
  const { pointsAmount } = useRedeemPointsBus();
  const { computeFinalTotal } = usePaymentCalculations();

  const finalTotal = useMemo(
    () => computeFinalTotal(summary.subtotal, orderDiscount, pointsAmount),
    [summary.subtotal, orderDiscount, pointsAmount, computeFinalTotal]
  );

  const change = customerAmount > finalTotal ? customerAmount - finalTotal : 0;
  const points = Math.floor(finalTotal / POS_CONFIG.POINTS_EARN_RATE);

  const handlePayment = () => {
    if (!activeShift?.id) {
      toast.error("Chưa mở ca làm việc", {
        description: "Vui lòng mở ca trước khi thực hiện bán hàng",
      });
      return;
    }
    if (customerAmount < finalTotal) {
      toast.error("Số tiền khách đưa không đủ", {
        description: `Cần thêm ${(finalTotal - customerAmount).toLocaleString("vi-VN")} ₫`,
      });
      return;
    }
    paymentStates.setConfirmPaymentOpen(true);
  };

  const handleConfirmPaymentWrapper = async () => {
    await handleConfirmPayment(
      finalTotal,
      deliveryStates.isDelivery,
      deliveryStates.source,
      paymentStates.selectedPaymentMethod
    );
  };

  return {
    customerAmount,
    setCustomerAmount,
    ...paymentStates,
    ...deliveryStates,
    finalTotal,
    change,
    points,
    handlePayment,
    handleConfirmPayment: handleConfirmPaymentWrapper,
    isCheckingOut,
  };
}
