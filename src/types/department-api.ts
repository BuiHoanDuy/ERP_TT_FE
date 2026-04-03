import { DepartmentData } from "./department";

export interface DepartmentApiResponse {
  succeeded: boolean;
  message: string;
  statusCode: number;
  code: string;
  data: DepartmentData[];
  errors: any;
}
export interface DepartmentTreeNode {
  Id: string;
  Code: string;
  Name: string;
  ParentId: string;
  Level: number;
  Status: string;
  children?: DepartmentTreeNode[];
}

export interface CreateDepartmentRequest {
  code: string;
  name: string;
  parentId: string | null;
  level: number;
  departmentType: string;
  location?: string;
  description?: string;
  leaderId: string;
}

export interface UpdateDepartmentRequest {
  code: string;
  name: string;
  parentId: string | null;
  level: number;
  departmentType: string;
  location?: string;
  description?: string;
  leaderId: string;
  status: string;
}

export interface Employee {
  id: string;
  code: string;
  fullName: string;
  status: string;
}

export interface DepartmentType {
  code: string;
  name: string;
  status: string;
}
