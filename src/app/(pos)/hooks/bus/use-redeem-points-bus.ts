"use client";
import React from "react";
import { usePosUiStore } from "@/app/(pos)/store/use-pos-ui-store";

export function useRedeemPointsBus() {
  const activeOrderId = usePosUiStore((s) => s.activeOrderId);
  const redeemed = usePosUiStore((s) => s.orders[s.activeOrderId]?.redeemed);
  const redeem = usePosUiStore((s) => s.redeemPoints);
  const cancel = usePosUiStore((s) => s.cancelRedeem);

  const pointsAmount = redeemed?.amount || 0;
  const pointsUsed = redeemed?.used || 0;

  const redeemPoints = React.useCallback(
    (points: number) => {
      redeem(points);
    },
    [redeem, activeOrderId]
  );

  const cancelRedeem = React.useCallback(() => {
    cancel();
  }, [cancel, activeOrderId]);

  return { pointsAmount, pointsUsed, redeemPoints, cancelRedeem } as const;
}
