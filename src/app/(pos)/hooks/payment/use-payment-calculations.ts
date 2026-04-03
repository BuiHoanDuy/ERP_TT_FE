"use client";
import React from "react";

export function usePaymentCalculations() {
  const computeFinalTotal = React.useCallback(
    (subtotal: number, orderDiscount: number, pointsAmount: number): number => {
      const safeSubtotal = Number(subtotal) || 0;
      const safeOrderDiscount = Number(orderDiscount) || 0;
      const safePoints = Number(pointsAmount) || 0;
      return Math.max(0, safeSubtotal - safeOrderDiscount - safePoints);
    },
    []
  );

  const parseCurrencyToInt = React.useCallback((input: string): number => {
    if (!input) return 0;
    const numeric = input.replace(/\./g, "").replace(/[^0-9-]/g, "");
    const value = parseInt(numeric, 10);
    return Number.isFinite(value) ? value : 0;
  }, []);

  return {
    computeFinalTotal,
    parseCurrencyToInt,
  } as const;
}
