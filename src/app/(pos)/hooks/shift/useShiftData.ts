"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Denomination, ShiftData, Employee } from "../../types";
import { STANDARD_DENOMINATIONS } from "../../constants/shift";
import { POS_ROUTES } from "../../utils/routing/pos-routes";
import {
  parseBackendDateTimeLocal,
  formatViDate,
  formatViTime,
} from "../../utils/formatting/format";
import {
  useStartSessionMutation,
  useStartNewSessionMutation,
  useGetLatestPreviousSessionQuery,
  useGetCurrentActiveSessionQuery,
  useCheckActiveSessionQuery,
  useGetCurrentEmployeeQuery,
} from "../../../../store/features/shift/shiftApi";
import type { PosSessionInfo, CashCountInfo } from "@/types/shift";
import { safeLocalStorage } from "@/utils/localStorage";

export function useShiftData() {
  const router = useRouter();
  const [denominations, setDenominations] = useState<Denomination[]>(
    STANDARD_DENOMINATIONS
  );
  const [currentShiftNote, setCurrentShiftNote] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isCashCountConfirmed, setIsCashCountConfirmed] = useState(false);
  const [activeShift, setActiveShift] = useState<PosSessionInfo | null>(null);
  const [currentTime, setCurrentTime] = useState<{
    time: string;
    date: string;
  } | null>(null);

  const searchParams = useSearchParams();
  const urlPosId =
    typeof window !== "undefined" ? searchParams.get("posId") || "" : "";
  const storedPosId =
    typeof window !== "undefined"
      ? safeLocalStorage.getItem("posId") || ""
      : "";
  const posId = storedPosId || urlPosId;

  useEffect(() => {
    if (urlPosId && !storedPosId) {
      safeLocalStorage.setItem("posId", urlPosId);
    }
  }, [urlPosId]);

  const [, { isLoading: isStartingShift, error: startShiftError }] =
    useStartSessionMutation();
  const [
    startNewSessionMutation,
    { isLoading: isStartingNewShift, error: startNewShiftError },
  ] = useStartNewSessionMutation();
  const {
    data: previousSessionData,
    isLoading: isLoadingPrevious,
    error: previousError,
  } = useGetLatestPreviousSessionQuery({ posId }, { skip: !posId });

  const {
    data: currentSessionData,
    isLoading: isLoadingCurrent,
    error: currentError,
  } = useGetCurrentActiveSessionQuery({ posId }, { skip: !posId });

  const { isLoading: isLoadingActive, error: activeError } =
    useCheckActiveSessionQuery({ posId }, { skip: !posId });

  const {
    data: currentEmployeeData,
    isLoading: isLoadingCurrentEmployee,
    error: currentEmployeeError,
  } = useGetCurrentEmployeeQuery();

  const isLoading =
    isStartingShift ||
    isStartingNewShift ||
    isLoadingPrevious ||
    isLoadingCurrent ||
    isLoadingActive ||
    isLoadingCurrentEmployee;
  const error =
    startShiftError ||
    startNewShiftError ||
    previousError ||
    currentError ||
    activeError ||
    currentEmployeeError;

  const updateDenominationQuantity = useCallback(
    (value: number, quantity: number) => {
      setDenominations((prev) =>
        prev.map((denom) =>
          denom.value === value
            ? { ...denom, quantity, total: denom.value * quantity }
            : denom
        )
      );
    },
    []
  );

  const updateDenominationNote = useCallback((value: number, note: string) => {
    setDenominations((prev) =>
      prev.map((denom) => (denom.value === value ? { ...denom, note } : denom))
    );
  }, []);

  const calculateTotal = useCallback(() => {
    return denominations.reduce((sum, denom) => sum + denom.total, 0);
  }, [denominations]);

  const convertCashCountsToDenominations = useCallback(
    (cashCounts: CashCountInfo[]): Denomination[] => {
      const normalizeToValue = (label: string | undefined): number | null => {
        if (!label) return null;
        const digits = label.replace(/[^0-9]/g, "");
        if (!digits) return null;
        const value = parseInt(digits, 10);
        return Number.isNaN(value) ? null : value;
      };

      const valueToCashCount = new Map<number, CashCountInfo>();
      for (const cc of cashCounts) {
        const val = normalizeToValue(cc.denomination);
        if (val != null && !valueToCashCount.has(val)) {
          valueToCashCount.set(val, cc);
        }
      }

      return STANDARD_DENOMINATIONS.map((denom: Denomination) => {
        const byValue = valueToCashCount.get(denom.value);
        const byLabel = cashCounts.find(
          (cc) => (cc.denomination || "").trim() === denom.label
        );
        const cashCount = byValue || byLabel;
        return {
          ...denom,
          quantity: cashCount?.count || 0,
          total: cashCount?.totalAmount || 0,
          note: cashCount?.note || "",
        };
      });
    },
    []
  );

  const getShiftData = useCallback((): ShiftData => {
    const totalAmount = calculateTotal();

    const currentEmployee: Employee = {
      id: currentEmployeeData?.data?.employeeId || "Chưa xác định",
      name: currentEmployeeData?.data?.fullName || "Chưa xác định",
      employeeId: currentEmployeeData?.data?.employeeCode || "Chưa xác định",
    };

    const previousSession = previousSessionData?.data?.previousSession;
    const previousCashCounts = previousSession?.cashCounts || [];
    const previousDenominations =
      convertCashCountsToDenominations(previousCashCounts);
    const previousTotalAmount = previousCashCounts.reduce(
      (sum, cc) => sum + cc.totalAmount,
      0
    );

    const currentSession = currentSessionData?.data?.currentSession;
    const currentShiftNumber = currentSession?.id || "Chưa xác định";

    return {
      previousShift: {
        info: {
          employee: {
            id: previousSession?.employeeId || "Chưa xác định",
            name: previousSession?.employeeName || "Chưa xác định",
            employeeId: previousSession?.employeeCode || "Chưa xác định",
          },
          shiftNumber: previousSession?.shiftId || "Chưa xác định",
          startTime: previousSession?.startTime
            ? formatViTime(parseBackendDateTimeLocal(previousSession.startTime))
            : "Chưa xác định",
          endTime: previousSession?.endTime
            ? formatViTime(parseBackendDateTimeLocal(previousSession.endTime))
            : "Chưa xác định",
          startDate: previousSession?.startTime
            ? formatViDate(parseBackendDateTimeLocal(previousSession.startTime))
            : "Chưa xác định",
          endDate: previousSession?.endTime
            ? formatViDate(parseBackendDateTimeLocal(previousSession.endTime))
            : "Chưa xác định",
        },
        cash: {
          totalAmount: previousTotalAmount,
          denominations: previousDenominations,
        },
        note: previousSession?.note || "",
      },
      currentShift: {
        info: {
          employee: currentEmployee,
          shiftNumber: currentShiftNumber,
          startTime: currentTime?.time || "Chưa xác định",
          startDate: currentTime?.date || "Chưa xác định",
        },
        cash: {
          totalAmount,
          denominations,
        },
        note: currentShiftNote,
      },
    };
  }, [
    denominations,
    currentShiftNote,
    calculateTotal,
    previousSessionData,
    convertCashCountsToDenominations,
    currentTime,
    currentEmployeeData,
    currentSessionData,
  ]);

  const confirmStartShift = useCallback(async (): Promise<boolean> => {
    try {
      const shiftData = getShiftData();
      const totalAmountRaw = calculateTotal();
      const totalAmount = Number.isFinite(totalAmountRaw) ? totalAmountRaw : 0;
      const prevRaw = shiftData?.previousShift?.cash?.totalAmount ?? 0;
      const previousTotalAmount = Number.isFinite(prevRaw) ? prevRaw : 0;
      const cashDifference = Number(totalAmount - previousTotalAmount) || 0;

      if (cashDifference !== 0 && !currentShiftNote.trim()) {
        toast.error("Bắt buộc phải có ghi chú khi có chênh lệch tiền mặt");
        return false;
      }

      if (totalAmount < 0 && !currentShiftNote.trim()) {
        toast.error(
          "Bắt buộc phải có ghi chú giải thích khi tổng tiền âm (mất tiền)"
        );
        return false;
      }

      const startNewSessionData = {
        posId,
        openingCash: Number(totalAmount) || 0,
        cashDifference: Number(cashDifference) || 0,
        note: currentShiftNote || undefined,
      };

      const result =
        await startNewSessionMutation(startNewSessionData).unwrap();
      if (result.data) {
        // Persist sessionId for end-shift fallback flow
        try {
          const newSessionId =
            (result as any)?.data?.sessionId ||
            (result as any)?.data?.session?.id ||
            "";
          if (newSessionId) {
            safeLocalStorage.setItem("currentSessionId", newSessionId);
          }
        } catch (_) {}
        setIsConfirmed(true);
        toast.dismiss("shift-success");
        toast.success("Bắt đầu ca làm việc thành công!", {
          id: "shift-success",
        });
        setTimeout(() => {
          router.push(POS_ROUTES.DEFAULT);
        }, 2000);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error("Failed to start new session:", err);
      const errorMessage =
        err?.data?.message ||
        err?.message ||
        "Có lỗi xảy ra khi bắt đầu ca làm việc";
      toast.dismiss("shift-error");
      toast.error(errorMessage, { id: "shift-error" });
      return false;
    }
  }, [
    getShiftData,
    calculateTotal,
    currentShiftNote,
    startNewSessionMutation,
    posId,
    router,
  ]);

  const confirmCashCount = useCallback(() => {
    setIsCashCountConfirmed(true);
  }, []);

  const editCashCount = useCallback(() => {
    setIsCashCountConfirmed(false);
  }, []);

  const cancelStartShift = useCallback(() => {
    router.push(POS_ROUTES.DEFAULT);
  }, [router]);

  useEffect(() => {
    const now = new Date();
    setCurrentTime({
      time: now.toLocaleTimeString("vi-VN", { hour12: false }),
      date: now.toLocaleDateString("vi-VN"),
    });
  }, []);

  useEffect(() => {
    const cashCounts = previousSessionData?.data?.previousSession?.cashCounts;
    if (cashCounts) {
      const previousDenominations =
        convertCashCountsToDenominations(cashCounts);
      setDenominations(previousDenominations);
    }
  }, [previousSessionData, convertCashCountsToDenominations]);

  useEffect(() => {
    if (currentSessionData?.data?.currentSession) {
      setActiveShift(currentSessionData.data.currentSession);
    }
  }, [currentSessionData]);

  useEffect(() => {
    if (error) {
      toast.dismiss("shift-error");
      const message = typeof error === "string" ? error : "Có lỗi xảy ra";
      toast.error(message, { id: "shift-error" });
    }
  }, [error]);

  return {
    denominations,
    currentShiftNote,
    isConfirmed,
    isCashCountConfirmed,
    activeShift,
    isLoading,
    error,
    updateDenominationQuantity,
    updateDenominationNote,
    setCurrentShiftNote,
    calculateTotal,
    getShiftData,
    confirmCashCount,
    editCashCount,
    confirmStartShift,
    cancelStartShift,
    clearError: () => {},
    currentEmployee: currentEmployeeData?.data || null,
  };
}
