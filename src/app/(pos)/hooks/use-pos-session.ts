"use client";
import { useCashDropLatestMutation } from "@/store/features/pos/session/posSessionApi";
import { CashDropLatestRequest } from "@/types/pos/orders/pos-sessions";
import { toast } from "sonner";

export type CurrentSession = { id: string };

export const usePosSession = (): {
  currentSession: CurrentSession | null;
  isLoadingCurrentSession: boolean;
  refetchCurrentSession: () => Promise<void>;
  cashDropLatest: (data: CashDropLatestRequest) => Promise<any>;
  isCashDropLatestLoading: boolean;
  isOpeningSession: boolean;
  isClosingSession: boolean;
} => {
  const [cashDropLatest, { isLoading: isCashDropLatestLoading }] =
    useCashDropLatestMutation();
  const isOpeningSession = false;
  const isClosingSession = false;
  const isLoadingCurrentSession = false;
  const currentSession = null as CurrentSession | null;
  const refetchCurrentSession = () => Promise.resolve();

  const handleCashDropLatest = async (data: CashDropLatestRequest) => {
    try {
      const result = await cashDropLatest(data).unwrap();
      toast.success("Rút tiền thành công!");
      return result;
    } catch (error: any) {
      const errorMessage =
        error?.data?.message || error?.message || "Có lỗi xảy ra khi rút tiền";
      toast.error(errorMessage);
      throw error;
    }
  };

  return {
    // Current session
    currentSession,
    isLoadingCurrentSession,
    refetchCurrentSession,

    cashDropLatest: handleCashDropLatest,
    isCashDropLatestLoading,

    isOpeningSession,
    isClosingSession,
  };
};
