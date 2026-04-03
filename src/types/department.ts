import { BaseSearchRequest } from "./response";

export interface Department {
  id: string;
  name: string;
  level: number;
}

export interface DepartmentData {
  id: string;
  code: string;
  name: string;
  parentId: string;
  level: number;
  departmentType: string;
  location?: string;
  description?: string;
  leaderId: string;
  status: string;
  leaderName?: string;
  parentName?: string;
}

export type GetAllDepartmentResponse = BaseSearchRequest;

export interface DepartmentApiResponse {
  succeeded: boolean;
  message: string;
  statusCode: number;
  code: string;
  data: DepartmentData[];
  errors: any;
}

export interface CreateDepartmentResponse {
  succeeded: boolean;
  message: string;
  statusCode: number;
  code: string;
  data: DepartmentData;
  errors: any;
}

export interface UpdateDepartmentResponse {
  succeeded: boolean;
  message: string;
  statusCode: number;
  code: string;
  data: DepartmentData;
  errors: any;
}

export interface DepartmentDetailResponse {
  succeeded: boolean;
  message: string;
  statusCode: number;
  code: string;
  data: DepartmentData;
  errors: any;
}
