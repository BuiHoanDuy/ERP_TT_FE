import { useMemo } from "react";
import { usePaymentCalculations } from "./use-payment-calculations";
import { useRedeemPointsBus } from "@/app/(pos)/hooks/bus/use-redeem-points-bus";
import { useActiveCustomerAmount } from "@/app/(pos)/store/use-pos-ui-store";
import { POS_CONFIG } from "@/app/(pos)/constants/pos-constants";

/**
 * Memoized hook for payment calculations
 * Optimizes performance by preventing unnecessary recalculations
 */
export function usePaymentCalculationsMemoized(
  subtotal: number,
  orderDiscount: number
) {
  const { computeFinalTotal } = usePaymentCalculations();
  const { pointsAmount } = useRedeemPointsBus();
  const customerAmount = useActiveCustomerAmount();

  // Memoize final total calculation
  const finalTotal = useMemo(() => {
    return computeFinalTotal(subtotal, orderDiscount, pointsAmount);
  }, [subtotal, orderDiscount, pointsAmount, computeFinalTotal]);

  // Memoize change calculation
  const change = useMemo(() => {
    return customerAmount > finalTotal ? customerAmount - finalTotal : 0;
  }, [customerAmount, finalTotal]);

  // Memoize points calculation
  const points = useMemo(() => {
    return Math.floor(finalTotal / POS_CONFIG.POINTS_EARN_RATE);
  }, [finalTotal]);

  // Memoize payment validation
  const isPaymentValid = useMemo(() => {
    return customerAmount >= finalTotal && finalTotal > 0;
  }, [customerAmount, finalTotal]);

  return {
    finalTotal,
    change,
    points,
    isPaymentValid,
    customerAmount,
    pointsAmount,
  } as const;
}
