"use client";
import { useCallback } from "react";
import { usePosCart } from "@/app/(pos)/hooks";
import { useCheckoutMutation } from "@/store/features/pos/orders/posOrderApi";
import { useOrderCompletedBus } from "@/app/(pos)/hooks/bus/use-order-completed-bus";
import { useRedeemPointsBus } from "@/app/(pos)/hooks/bus/use-redeem-points-bus";
import { useCustomerId } from "./use-customer-id";
import {
  usePosUiStore,
  useActivePayments,
  useClearPayments,
  useGetDeliveryPayload,
} from "@/app/(pos)/store/use-pos-ui-store";
import { POS_CONFIG, POS_MESSAGES } from "@/app/(pos)/constants/pos-constants";
import { toast } from "sonner";
import { usePosHeaderInfo } from "@/app/(pos)/hooks/use-pos-header-info";
import { useShiftData } from "@/app/(pos)/hooks/shift/useShiftData";

export function usePaymentActions() {
  const { state, dispatch } = usePosCart();
  const [checkout, { isLoading: isCheckingOut }] = useCheckoutMutation();
  const { dispatchOrderCompleted } = useOrderCompletedBus();
  const { cancelRedeem, pointsUsed } = useRedeemPointsBus();
  const { getGlobalCustomerId } = useCustomerId();
  const setCustomerAmount = usePosUiStore((s) => s.setCustomerAmount);
  const { employeeId } = usePosHeaderInfo();
  const { activeShift } = useShiftData();
  const savedPayments = useActivePayments();
  const clearPayments = useClearPayments();
  const getDelivery = useGetDeliveryPayload();

  const handleConfirmPayment = useCallback(
    async (
      finalTotal: number,
      isDelivery: boolean,
      source?: string,
      selectedPaymentMethod?: string
    ) => {
      try {
        const { items, voucherId } = state;

        const normalizedItems = items
          .filter((i) => !i.isGift)
          .map((i) => ({
            productId: i.productId || i.id,
            quantity: i.quantity,
            promotionId: i.promotionInfo?.id,
            discountId:
              "discountId" in i && i.discountId ? i.discountId : undefined,
          }));

        const discounts = normalizedItems
          .map((it) =>
            it.promotionId
              ? { productId: it.productId, promotionId: it.promotionId }
              : it.discountId
                ? { productId: it.productId, discountId: it.discountId }
                : null
          )
          .filter(Boolean) as Array<{
          productId: string;
          promotionId?: string;
          discountId?: string;
        }>;

        const payload = {
          shopId: POS_CONFIG.DEFAULT_SHOP_ID,
          employeeId: employeeId ?? "",
          sessionId: activeShift?.id || POS_CONFIG.DEFAULT_SESSION_ID,
          customerId: getGlobalCustomerId(),
          items: normalizedItems,
          discounts,
          voucherId: voucherId ?? undefined,
          payment:
            Array.isArray(savedPayments) && savedPayments.length > 0
              ? savedPayments.map((p) => ({
                  method: p.method,
                  amount: Number(p.amount) || 0,
                }))
              : [
                  {
                    method: selectedPaymentMethod || "Cash",
                    amount: finalTotal,
                  },
                ],
          pointsToRedeem: pointsUsed && pointsUsed > 0 ? pointsUsed : undefined,
          delivery: isDelivery
            ? (getDelivery() ?? {
                isDelivery: true,
                deliveryServiceName: source,
              })
            : undefined,
        };

        const res = await checkout(payload).unwrap();

        toast.success(res.message || POS_MESSAGES.SUCCESS.PAYMENT_SUCCESS, {
          description: `Mã đơn: ${res.data?.orderCode}`,
        });

        dispatch({ type: "CLEAR_CART" });
        dispatch({ type: "SET_ORDER_DISCOUNT", payload: 0 });
        setCustomerAmount(0);
        clearPayments();
        cancelRedeem();
        dispatchOrderCompleted(getGlobalCustomerId());

        return res;
      } catch (err: any) {
        toast.error(POS_MESSAGES.ERROR.PAYMENT_FAILED, {
          description: err?.data?.message || "Vui lòng thử lại",
        });
        throw err;
      }
    },
    [
      state,
      checkout,
      getGlobalCustomerId,
      employeeId,
      activeShift,
      setCustomerAmount,
      cancelRedeem,
      dispatchOrderCompleted,
      dispatch,
      savedPayments,
      pointsUsed,
    ]
  );

  return {
    handleConfirmPayment,
    isCheckingOut,
  } as const;
}
