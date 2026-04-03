import { BaseResponse } from "@/types/response";

export interface PosSessionInfo {
  id: string;
  posId: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  shiftId: string;
  startTime: string;
  endTime?: string;
  openingCash: number;
  actualClosingCash?: number;
  expectedClosingCash?: number;
  cashDifference?: number;
  totalSales: number;
  totalCash: number;
  totalCard: number;
  totalQR: number;
  totalOther: number;
  note?: string;
  cashDrop?: number;
  cashDropTime?: string;
  cashDropNote?: string;
  cashDropBy?: string;
  status: string;
  createdOn: string;
  createdBy: string;
  modifiedOn?: string;
  modifiedBy?: string;
  cashCounts?: CashCountInfo[];
}

export interface CashCountInfo {
  id: string;
  denomination: string;
  count: number;
  totalAmount: number;
  note?: string;
  by: string;
  createdOn: string;
}

export interface LatestPreviousSessionResponse
  extends BaseResponse<{
    previousSession: PosSessionInfo | null;
    cashCounts: CashCountInfo[];
  }> {}

export interface CurrentSessionResponse
  extends BaseResponse<{
    currentSession: PosSessionInfo | null;
  }> {}

export interface CheckActiveSessionResponse
  extends BaseResponse<{
    hasActiveSession: boolean;
  }> {}

export interface StartSessionRequest {
  posId: string;
  employeeId: string;
  openingCash: number;
  note?: string;
  cashCounts?: {
    denomination: string;
    count: number;
    totalAmount: number;
    note?: string;
  }[];
}

export interface StartNewSessionRequest {
  posId: string;
  openingCash: number;
  cashDifference: number;
  note?: string;
}

export interface EndSessionRequest {
  sessionId: string;
  actualClosingCash: number;
  note?: string;
  cashCounts?: {
    denomination: string;
    count: number;
    totalAmount: number;
    note?: string;
  }[];
}

export interface StartSessionResponse
  extends BaseResponse<{
    session: PosSessionInfo;
  }> {}

export interface StartNewSessionResponse
  extends BaseResponse<{
    sessionId: string;
    posId: string;
    employeeId: string;
    startTime: string;
    openingCash: number;
    cashDifference: number;
    note: string;
    status: string;
    createdOn: string;
    createdBy: string;
  }> {}

export interface EndSessionResponse
  extends BaseResponse<{
    session: PosSessionInfo;
  }> {}
