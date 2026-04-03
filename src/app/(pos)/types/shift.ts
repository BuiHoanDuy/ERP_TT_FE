export interface Denomination {
  value: number;
  label: string;
  quantity: number;
  total: number;
  note: string;
}

export interface Employee {
  id: string;
  name: string;
  employeeId: string;
}

export interface ShiftInfo {
  employee: Employee;
  shiftNumber: string;
  startTime: string;
  endTime?: string;
  startDate: string;
  endDate?: string;
}

export interface CashInfo {
  totalAmount: number;
  denominations: Denomination[];
  difference?: number;
}

export interface ShiftData {
  previousShift: {
    info: ShiftInfo;
    cash: CashInfo;
    note: string;
  };
  currentShift: {
    info: ShiftInfo;
    cash: CashInfo;
    note: string;
  };
}

export interface StartShiftFormData {
  previousShiftCash: Denomination[];
  currentShiftNote: string;
  confirmed: boolean;
}
