import { BaseSearchRequest } from "./response";

export interface EmployeePosition extends BaseSearchRequest {
  positionId?: string;
  departmentId?: string;
  startDateFrom?: string;
  startDateTo?: string;
}

export interface EmployeePositionData {
  id: string;
  employeeCode: string;
  fullName: string;
  position: {
    id: string | null;
    title: string;
    code: string | null;
  } | null;
  department: {
    id: string | null;
    name: string;
    code: string | null;
  } | null;
  startDate: Date | null;
  isProbation: boolean;
  managerName: string | null;
}

export interface EmployeePositionResponse extends EmployeePosition {
  id: string;
}

export interface BaseEmployeePosition {
  employeeId: string;
  positionId: string | null;
  departmentId: string | null;
  managerId: string | null;
  buddyId: string | null;
  contractId: string | null;
  startDate: Date;
  endDate: Date | null;
  isProbation: boolean;
  note?: string | null;
  status: string;
  createdBy?: string;
  createdOn?: Date;
  modifiedBy?: string | null;
  modifiedOn?: Date | null;
}
