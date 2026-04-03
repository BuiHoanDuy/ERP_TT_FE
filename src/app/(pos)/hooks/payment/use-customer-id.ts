"use client";
import { useCallback } from "react";
import { usePosUiStore } from "@/app/(pos)/store/use-pos-ui-store";

export function useCustomerId() {
  const activeOrderId = usePosUiStore((s) => s.activeOrderId);
  const orders = usePosUiStore((s) => s.orders);
  const setCustomerIdStore = usePosUiStore((s) => s.setCustomerId);
  const setSelectedCustomerStore = usePosUiStore((s) => s.setSelectedCustomer);

  const customerId = orders[activeOrderId]?.customerId;

  const setGlobalCustomerId = useCallback(
    (id?: string) => {
      setCustomerIdStore(id);
    },
    [setCustomerIdStore]
  );

  const getGlobalCustomerId = useCallback(() => {
    return orders[activeOrderId]?.customerId;
  }, [orders, activeOrderId]);

  return {
    customerId,
    setGlobalCustomerId,
    getGlobalCustomerId,
    setSelectedCustomer: setSelectedCustomerStore,
  } as const;
}
