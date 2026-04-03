"use client";

import { useMemo } from "react";
import {
  useCheckActiveSessionQuery,
  useGetCurrentActiveSessionQuery,
} from "../../../store/features/shift/shiftApi";
import { safeLocalStorage } from "@/utils/localStorage";
import { ACTIONS, type Action } from "../config/actions";

export function useShiftActions() {
  const posId =
    typeof window !== "undefined"
      ? safeLocalStorage.getItem("posId") || ""
      : "";

  const { data: checkActiveData, isLoading } = useCheckActiveSessionQuery(
    { posId },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  );
  const { data: currentSessionData } = useGetCurrentActiveSessionQuery(
    { posId },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  );

  const hasActiveSession =
    currentSessionData?.data?.currentSession != null ||
    checkActiveData?.data?.hasActiveSession ||
    false;

  const actionsWithShiftState = useMemo((): Action[] => {
    const shiftToggle: Action = {
      key: "shiftToggle",
      label: hasActiveSession ? "Kết thúc ca" : "Bắt đầu ca",
      href: hasActiveSession ? "/shift/end-shift" : "/shift/start-shift",
      disabled: false,
    };
    const others = ACTIONS.filter(
      (a) => a.key !== "shift" && a.key !== "endShift"
    );
    return [shiftToggle, ...others];
  }, [hasActiveSession]);

  return {
    actions: actionsWithShiftState,
    hasActiveSession,
    isLoading,
  };
}
