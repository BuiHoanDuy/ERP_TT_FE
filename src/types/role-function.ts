export interface AppFunction {
  Id: string;
  Name: string;
  Code: string;
  Description: string;
  Module: string;
  Category: string;
  Level: number;
  Status: string;
  CreatedOn?: string;
  CreatedBy?: string;
  ModifiedOn?: string;
  ModifiedBy?: string;
  Pid?: string;
}
export type ApiFunctionRaw = {
  id: string;
  name: string;
  code: string;
  description: string;
  module: string;
  category: string;
  level: number;
  status: string;
  createdOn?: string;
  createdBy?: string;
  modifiedOn?: string;
  modifiedBy?: string;
  pid?: string;
};

export interface RoleFunction {
  functionId: string;
  tableName: string;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  status: string;
  functionName: string;
  functionCode: string;
  Level: number;
  level?: number;
  parentId?: string;
  id?: string;
}
export interface FunctionNode {
  function?: AppFunction;
  role_function?: RoleFunction;
  children?: FunctionNode[];
}

export interface AvailableFunctionNode {
  function: AppFunction;
  children?: AvailableFunctionNode[];
}

export interface RoleInfo {
  Id: string;
  Name: string;
  Description: string;
  Status: string;
}

export interface AvailableFunction {
  functionId: string;
  functionName: string;
  functionCode: string;
  functionDescription: string;
  functionCategory: string;
}

export interface FunctionAssignment {
  functionId: string;
  tableName?: string;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  status?: string;
}

export interface FunctionsResponse {
  succeeded: boolean;
  message: string;
  code: string;
  data: {
    roleInfo: RoleInfo;
    functionTree: FunctionNode[];
  };
  errors: any | null;
}

export interface RoleFunctionsTableFilters {
  search: string;
  parentId: string;
  childId: string;
  status: string;
}
export interface AssignmentResponse {
  succeeded: boolean;
  message: string;
  code: string;
  data: any;
  errors: any;
}

export interface RawRole {
  id: number | string;
  name: string;
  description?: string;
  status: string;
}

export interface RawPermission {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
}

export interface RawFunctionNode {
  type: "function" | "role_function";
  id: number | string;
  name?: string;
  code?: string;
  description?: string;
  module?: string;
  category?: string;
  parentId?: number | string | null;
  level?: number;
  status?: string;
  createdAt?: Date | string;
  createdBy?: string;
  updatedAt?: Date | string | null;
  updatedBy?: string | null;
  functionId?: number | string;
  functionName?: string;
  functionCode?: string;
  tableName?: string;
  permissions?: RawPermission;
  children?: RawFunctionNode[];
}

export interface RawRoleFunctionResponse {
  role: RawRole;
  functions: RawFunctionNode[];
}
export type PermissionType = "Create" | "Read" | "Update" | "Delete";

export interface Permission {
  Create: boolean;
  Read: boolean;
  Update: boolean;
  Delete: boolean;
}

export type PermissionsState = {
  [functionId: string]: Permission;
};

export interface FlattenedRoleFunction {
  functionId: string;
  functionName: string;
  functionCode: string;
  functionDescription: string;
  functionCategory: string;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  level: number;
  tableName: string;
  status: string;
  parentPath: string;
  parentId?: string;
  level1ParentId?: string | null;
  level2ParentId?: string | null;
  level1ParentName?: string;
  level2ParentName?: string;
  roleFunctionId?: string;
  module?: string;
}
