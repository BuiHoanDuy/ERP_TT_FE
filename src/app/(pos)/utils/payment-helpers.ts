// Shared helpers and constants for POS payment-related logic

import { usePosUiStore } from "@/app/(pos)/store/use-pos-ui-store";

export const EVENT_FINAL_TOTAL_CHANGED = "pos:finalTotalChanged";
export const EVENT_CUSTOMER_AMOUNT_CHANGED = "pos:customerAmountChanged";
export const EVENT_REDEEM_POINTS = "pos:redeemPoints";
export const EVENT_CANCEL_REDEEM_POINTS = "pos:cancelRedeemPoints";
export const EVENT_SELECTED_CUSTOMER = "pos:selectedCustomer";
export const EVENT_ORDER_COMPLETED = "pos:orderCompleted";
export const EVENT_MANUAL_SCAN_SUBMIT = "pos:manualScanSubmit";

export function computeFinalTotal(
  subtotal: number,
  orderDiscount: number,
  pointsAmount: number
): number {
  const safeSubtotal = Number(subtotal) || 0;
  const safeOrderDiscount = Number(orderDiscount) || 0;
  const safePoints = Number(pointsAmount) || 0;
  return Math.max(0, safeSubtotal - safeOrderDiscount - safePoints);
}

export function parseCurrencyToInt(input: string): number {
  if (!input) return 0;
  const numeric = input.replace(/\./g, "").replace(/[^0-9-]/g, "");
  const value = parseInt(numeric, 10);
  return Number.isFinite(value) ? value : 0;
}

export function dispatchFinalTotalChanged(finalTotal: number): void {
  try {
    (window as any).__posFinalTotal = finalTotal;
    const evt = new CustomEvent(EVENT_FINAL_TOTAL_CHANGED, {
      detail: { finalTotal },
    });
    window.dispatchEvent(evt);
  } catch {}
}

export function dispatchCustomerAmountChanged(amount: number): void {
  try {
    const evt = new CustomEvent(EVENT_CUSTOMER_AMOUNT_CHANGED, {
      detail: { amount },
    });
    window.dispatchEvent(evt);
  } catch {}
  try {
    const setAmount = usePosUiStore.getState().setCustomerAmount;
    setAmount(amount);
  } catch {}
}

export function setGlobalCustomerId(customerId?: string): void {
  (window as any).__posCustomerId = customerId || undefined;
  try {
    const evt = new CustomEvent(EVENT_SELECTED_CUSTOMER, {
      detail: { customerId: customerId || null },
    });
    window.dispatchEvent(evt);
  } catch {}
}

export function getGlobalCustomerId(): string | undefined {
  return (window as any).__posCustomerId as string | undefined;
}

export function dispatchOrderCompleted(customerId?: string): void {
  try {
    const evt = new CustomEvent(EVENT_ORDER_COMPLETED, {
      detail: { customerId: customerId || null },
    });
    window.dispatchEvent(evt);
  } catch {}
}
