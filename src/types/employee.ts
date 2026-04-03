export interface BaseEmployee {
  id: string;
  fullName: string;
  employeeCode: string;
}

export interface SearchParams {
  search: string;
}
export type Employee = {
  id: string;
  employeeCode: string;
  linkedAccount?: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  position: string;
  department: string;
  departmentId: string;
  status: string;
  joinDate?: string;
  avatar?: string;
  address?: string;
  dateOfBirth?: string;
  salary?: number;
  managerId?: string;
  managerName?: string;
  createdBy?: string;
  createdOn?: string;
  isActive?: boolean;
  gender?: string;
  userName?: string;
  phone?: string;
  nationalId?: string;
};

export interface EmployeeFormData {
  employeeCode: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  position: string;
  departmentId: string;
  joinDate?: string;
  address?: string;
  dateOfBirth?: string;
  salary?: number;
  managerId?: string;
  status: string;
  isActive?: boolean;
}

export interface CreateEmployeeRequest {
  employeeCode?: string;
  firstName: string;
  lastName: string;
  userName?: string;
  linkedAccount?: string;
  email: string;
  phoneNumber?: string;
  position?: string;
  departmentId?: string;
  joinDate?: string;
  address?: string;
  dateOfBirth?: string;
  nationalId?: string;
  gender?: string;
  maritalStatus?: string;
  salary?: number;
  managerId?: string;
  status?: string;
  isActive?: boolean;
}

export type GetEmployeesRequest = {
  getAll?: boolean;
  search?: string;
  searchBy?: string;
  pageNum?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: string;
  status?: string;
  departmentId?: string;
  position?: string;
  email?: string;
  fullName?: string;
};

export type GetEmployeesResponse = {
  data: Employee[];
  pageNum: number;
  pageSize: number;
  total: number;
};

export interface EmployeeImportResponse {
  success: boolean;
  message: string;
  errors: string[];
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
  failedRows: Array<{
    rowIndex: number;
    error: string;
  }>;
}
