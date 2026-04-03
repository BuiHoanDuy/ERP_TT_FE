"use client";
import { useState } from "react";

/**
 * Hook for managing payment-related UI states
 * Separated from main payment logic for better maintainability
 */
export function usePaymentStates() {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("cash");
  const [confirmPaymentOpen, setConfirmPaymentOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  return {
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    confirmPaymentOpen,
    setConfirmPaymentOpen,
    paymentModalOpen,
    setPaymentModalOpen,
  } as const;
}
