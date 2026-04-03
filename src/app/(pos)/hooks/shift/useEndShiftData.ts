"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  EndShiftData,
  RevenueBreakdown,
  CashSummary,
  CashReconciliation,
} from "../../types";
import { POS_ROUTES } from "../../utils/routing/pos-routes";
import {
  parseBackendDateTimeLocal,
  formatViDate,
  formatViTime,
} from "../../utils/formatting/format";
import {
  useEndSessionMutation,
  useGetCurrentActiveSessionQuery,
  useSaveSessionCashCountsMutation,
  useGetSessionSalesDataQuery,
  useGetCurrentEmployeeQuery,
  useCheckActiveSessionQuery,
} from "../../../../store/features/shift/shiftApi";
import { STANDARD_DENOMINATIONS } from "../../constants/shift";
import { safeLocalStorage } from "@/utils/localStorage";

export function useEndShiftData() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [denominations, setDenominations] = useState(STANDARD_DENOMINATIONS);
  const [note, setNote] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [activeShift, setActiveShift] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState<{
    time: string;
    date: string;
  } | null>(null);

  // Resolve posId from localStorage or URL param - only on client side
  const [posId, setPosId] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlPosId = searchParams.get("posId") || "";
      const storedPosId = safeLocalStorage.getItem("posId") || "";
      const resolvedPosId = storedPosId || urlPosId;

      setPosId(resolvedPosId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlPosId = searchParams.get("posId") || "";
      const storedPosId = safeLocalStorage.getItem("posId") || "";

      if (urlPosId && !storedPosId) {
        safeLocalStorage.setItem("posId", urlPosId);
      }
    }
  }, [searchParams]);

  const [
    endSessionMutation,
    { isLoading: isEndingShift, error: endShiftError },
  ] = useEndSessionMutation();
  const [, { isLoading: isSavingCashCounts, error: saveCashCountsError }] =
    useSaveSessionCashCountsMutation();
  const {
    data: checkActiveData,
    isLoading: isLoadingCheckActive,
    error: checkActiveError,
    refetch: refetchActive,
  } = useCheckActiveSessionQuery(
    { posId },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
      skip: !posId,
    }
  );

  const {
    data: activeShiftData,
    isLoading: isLoadingActiveShift,
    error: activeShiftError,
  } = useGetCurrentActiveSessionQuery(
    { posId },
    {
      // Always try to fetch current session when have posId.
      // Avoid skipping by checkActive to ensure we still get session when check-active may be stale.
      skip: !posId,
    }
  );

  const {
    data: currentEmployeeData,
    isLoading: isLoadingCurrentEmployee,
    error: currentEmployeeError,
  } = useGetCurrentEmployeeQuery();
  const {
    data: salesData,
    isLoading: isLoadingSalesData,
    error: salesDataError,
  } = useGetSessionSalesDataQuery(
    {
      // Fallback: use sessionId persisted after start shift
      sessionId:
        activeShift?.id ||
        (typeof window !== "undefined"
          ? safeLocalStorage.getItem("currentSessionId") || ""
          : ""),
    },
    {
      skip: !(
        activeShift?.id ||
        (typeof window !== "undefined" &&
          safeLocalStorage.getItem("currentSessionId"))
      ),
    }
  );

  const isLoading =
    isEndingShift ||
    isLoadingCheckActive ||
    isLoadingActiveShift ||
    isSavingCashCounts ||
    isLoadingSalesData ||
    isLoadingCurrentEmployee;
  const error =
    endShiftError ||
    checkActiveError ||
    activeShiftError ||
    saveCashCountsError ||
    salesDataError ||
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

  const getEndShiftData = useCallback((): EndShiftData => {
    const totalAmount = calculateTotal();

    const revenueFromSession: RevenueBreakdown = {
      cash: Number(activeShift?.totalCash) || 0,
      electronicWallet: {
        card: Number(activeShift?.totalCard) || 0,
        qrPay: Number(activeShift?.totalQR) || 0,
      },
      other: Number(activeShift?.totalOther) || 0,
      total:
        (Number(activeShift?.totalCash) || 0) +
        (Number(activeShift?.totalCard) || 0) +
        (Number(activeShift?.totalQR) || 0) +
        (Number(activeShift?.totalOther) || 0),
    };

    const expectedAmount =
      Number(activeShift?.expectedClosingCash) ||
      Number(salesData?.data?.totalCash) ||
      0;

    const cashSummary: CashSummary = {
      startOfShift: Number(activeShift?.openingCash) || 0,
      endOfShift: totalAmount,
    };

    const reconciliation: CashReconciliation = {
      systemCash: expectedAmount,
      actualCash: totalAmount,
      difference: expectedAmount - totalAmount,
    };

    const currentEmployee = {
      id:
        activeShift?.employeeId ||
        currentEmployeeData?.data?.employeeId ||
        "Chưa xác định",
      name:
        activeShift?.employeeName ||
        currentEmployeeData?.data?.fullName ||
        "Chưa xác định",
      employeeId:
        activeShift?.employeeCode ||
        currentEmployeeData?.data?.employeeCode ||
        "Chưa xác định",
    };

    const startDt = activeShift?.startTime
      ? parseBackendDateTimeLocal(activeShift.startTime)
      : null;
    const nowDt = currentTime
      ? parseBackendDateTimeLocal(
          `${currentTime?.date.split("/").reverse().join("-")} ${currentTime?.time}`
        )
      : null;

    const defaultShiftInfo = {
      employee: currentEmployee,
      shiftNumber: activeShift?.id || "Không có ca đang hoạt động",
      startTime: startDt ? formatViTime(startDt) : "Chưa xác định",
      endTime: nowDt ? formatViTime(nowDt) : "Chưa xác định",
      startDate: startDt ? formatViDate(startDt) : "Chưa xác định",
      endDate: nowDt ? formatViDate(nowDt) : "Chưa xác định",
    };

    return {
      cashInventory: {
        denominations,
        totalAmount,
      },
      revenue: revenueFromSession,
      cashSummary: cashSummary,
      reconciliation: reconciliation,
      shiftInfo: defaultShiftInfo,
      note,
    };
  }, [
    denominations,
    note,
    calculateTotal,
    activeShift,
    currentTime,
    salesData,
    currentEmployeeData,
    checkActiveData,
  ]);

  const confirmEndShift = useCallback(async (): Promise<boolean> => {
    try {
      const fallbackSessionId =
        typeof window !== "undefined"
          ? safeLocalStorage.getItem("currentSessionId") || ""
          : "";
      const sessionId = activeShift?.id || fallbackSessionId;

      if (!sessionId) {
        toast.error("Không tìm thấy ca đang hoạt động");
        return false;
      }

      const cashCounts = denominations.map((denom) => ({
        denomination: denom.value.toString(),
        count: denom.quantity,
        totalAmount: denom.total,
        note: denom.note,
      }));
      const totalAmount = calculateTotal();
      const expectedAmount = salesData?.data?.totalCash || 0;
      const cashDifference = expectedAmount - totalAmount;
      if (cashDifference !== 0 && !note.trim()) {
        toast.error("Bắt buộc phải có ghi chú khi có chênh lệch tiền mặt");
        return false;
      }

      const endShiftData = {
        sessionId,
        actualClosingCash: totalAmount,
        note,
        cashCounts,
      };

      await endSessionMutation(endShiftData).unwrap();

      setIsConfirmed(true);
      toast.dismiss("shift-success");
      toast.success("Kết thúc ca làm việc thành công!", {
        id: "shift-success",
      });
      setTimeout(() => {
        try {
          if (typeof refetchActive === "function") {
            const maybePromise = refetchActive();
            if (
              maybePromise &&
              typeof (maybePromise as any).then === "function"
            ) {
              (maybePromise as Promise<any>).catch(() => {});
            }
          }
        } catch (_) {}
        try {
          router.refresh();
        } catch (_) {}
        router.push(POS_ROUTES.DEFAULT);
      }, 2000);
      return true;
    } catch (err: any) {
      console.error("Failed to end shift:", err);
      const errorMessage =
        err?.data?.message ||
        err?.message ||
        "Có lỗi xảy ra khi kết thúc ca làm việc";
      toast.dismiss("shift-error");
      toast.error(errorMessage, { id: "shift-error" });
      return false;
    }
  }, [
    activeShift,
    denominations,
    note,
    endSessionMutation,
    router,
    calculateTotal,
    salesData,
  ]);

  const cancelEndShift = useCallback(() => {
    toast.dismiss("shift-info");
    toast.info("Đã hủy kết thúc ca làm việc", { id: "shift-info" });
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
    if (activeShiftData?.data?.currentSession) {
      setActiveShift(activeShiftData.data.currentSession);
    }
  }, [activeShiftData]);

  useEffect(() => {
    if (
      checkActiveError ||
      activeShiftError ||
      currentEmployeeError ||
      salesDataError
    ) {
      toast.dismiss("shift-error");
      toast.error("Có lỗi xảy ra", { id: "shift-error" });
    }
  }, [
    checkActiveError,
    activeShiftError,
    currentEmployeeError,
    salesDataError,
  ]);

  useEffect(() => {
    if (currentEmployeeError) {
      toast.error("Không thể tải thông tin nhân viên hiện tại");
    }
  }, [currentEmployeeError]);

  useEffect(() => {
    if (salesDataError) {
      toast.error("Không thể tải dữ liệu bán hàng");
    }
  }, [salesDataError]);

  return {
    denominations,
    note,
    isConfirmed,
    activeShift,
    currentEmployee: currentEmployeeData?.data || null,
    isLoading,
    error,
    updateDenominationQuantity,
    updateDenominationNote,
    setNote,
    calculateTotal,
    getEndShiftData,
    confirmEndShift,
    cancelEndShift,
    clearError: () => {},
  };
}
