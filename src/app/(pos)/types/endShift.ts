export interface RevenueBreakdown {
  cash: number;
  electronicWallet: {
    card: number;
    qrPay: number;
  };
  other: number;
  total: number;
}

export interface CashSummary {
  startOfShift: number;
  endOfShift: number;
}

export interface CashReconciliation {
  systemCash: number;
  actualCash: number;
  difference: number;
}

export interface EndShiftData {
  cashInventory: {
    denominations: Array<{
      value: number;
      label: string;
      quantity: number;
      total: number;
      note: string;
    }>;
    totalAmount: number;
  };
  revenue: RevenueBreakdown;
  cashSummary: CashSummary;
  reconciliation: CashReconciliation;
  shiftInfo: {
    employee: {
      id: string;
      name: string;
      employeeId: string;
    };
    shiftNumber: string;
    startTime: string;
    endTime: string;
    startDate: string;
    endDate: string;
  };
  note: string;
}
