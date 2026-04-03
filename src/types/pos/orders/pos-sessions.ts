export interface CashDropRequest {
  sessionId: string;
  amount: number;
  note: string;
}

export interface CashDropResponseData {
  Id: string;
  PosId: string;
  StartTime: string;
  EndTime: string | null;
  EmployeeId: string;
  OpeningCash: number;
  ActualClosingCash: number | null;
  ExpectedClosingCash: number | null;
  CashDifference: number | null;
  CashDrop: number;
  CashDropTime: string;
  CashDropNote: string;
  CashDropBy: string;
  TotalCash: number;
  TotalCard: number;
  TotalQR: number;
  TotalOther: number;
  TotalSales: number;
  Note: string | null;
  Status: string;
  CreatedOn: string;
  CreatedBy: string;
  ModifiedOn: string;
  ModifiedBy: string;
}

export interface PosSessionItem {
  Id: string;
  PosId: string;
  StartTime: string;
  EndTime: string | null;
  EmployeeId: string;
  OpeningCash: number;
  ActualClosingCash: number | null;
  ExpectedClosingCash: number | null;
  CashDifference: number | null;
  CashDrop: number;
  CashDropTime: string | null;
  CashDropNote: string | null;
  CashDropBy: string | null;
  TotalCash: number;
  TotalCard: number;
  TotalQR: number;
  TotalOther: number;
  TotalSales: number;
  Note: string | null;
  Status: string;
  CreatedOn: string;
  CreatedBy: string;
  ModifiedOn: string | null;
  ModifiedBy: string | null;
}

export interface LastClosedAmount {
  id: string;
  posId: string;
  actualClosingCash: number;
  cashDrop: number;
  remaining: number;
  endTime: string;
}

export interface CashDropLatestRequest {
  posId: string;
  amount: number;
  note: string;
}
