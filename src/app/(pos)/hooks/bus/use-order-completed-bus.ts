"use client";
import React from "react";
import { EVENT_ORDER_COMPLETED } from "@/app/(pos)/utils/payment-helpers";

export function useOrderCompletedBus(
  onOrderCompleted?: (customerId?: string) => void
) {
  const dispatchOrderCompleted = React.useCallback(
    (customerId?: string) => {
      try {
        const evt = new CustomEvent(EVENT_ORDER_COMPLETED, {
          detail: { customerId: customerId || null },
        });
        window.dispatchEvent(evt);
      } catch {}

      onOrderCompleted?.(customerId);
    },
    [onOrderCompleted]
  );

  React.useEffect(() => {
    if (!onOrderCompleted) return;

    const handler = (e: any) => {
      const customerId = e?.detail?.customerId as string | null | undefined;
      onOrderCompleted(customerId || undefined);
    };

    window.addEventListener(EVENT_ORDER_COMPLETED, handler as EventListener);
    return () =>
      window.removeEventListener(
        EVENT_ORDER_COMPLETED,
        handler as EventListener
      );
  }, [onOrderCompleted]);

  return { dispatchOrderCompleted };
}
