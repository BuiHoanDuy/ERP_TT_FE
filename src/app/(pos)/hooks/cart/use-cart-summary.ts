import { useMemo } from "react";
import { usePosCart } from "./cart-context";
import { calculateCartSummary } from "@/app/(pos)/utils/calculations/pos-calculations";

/**
 * Memoized hook for cart summary calculations
 * Optimizes performance by preventing unnecessary recalculations
 */
export function useCartSummary() {
  const { state } = usePosCart();
  const { items, orderDiscount } = state;

  // Memoize cart summary calculation
  const summary = useMemo(() => {
    return calculateCartSummary(items);
  }, [items]);

  // Memoize product count calculation
  const productCount = useMemo(() => {
    return items.filter((i) => !i.isGift).length;
  }, [items]);

  // Memoize gift count calculation
  const giftCount = useMemo(() => {
    return items.filter((i) => i.isGift).length;
  }, [items]);

  // Memoize total items count
  const totalItemsCount = useMemo(() => {
    return items.length;
  }, [items]);

  return {
    summary,
    productCount,
    giftCount,
    totalItemsCount,
    orderDiscount,
  } as const;
}
