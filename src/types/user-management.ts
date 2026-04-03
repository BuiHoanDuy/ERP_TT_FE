export interface User {
  _id?: string;
  username: string;
  fullname: string;
  email: string;
  isActive: boolean;
  statusId: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Role {
  roleId: number;
  roleName: string;
  description: string;
}

export interface UserRole {
  username: string;
  roleId: number;
}

export interface Module {
  moduleId: number;
  moduleName: string;
}

export interface Menu {
  menuId: string;
  menuName: string;
  moduleId: number;
  parentId?: string;
}

export interface RolePermission {
  roleId: number;
  menuId: string;
  viewRight: boolean;
  insertRight: boolean;
  updateRight: boolean;
  deleteRight: boolean;
  limitedPrint: number;
}

export interface UserPermission {
  UserName: string;
  menuId: string;
  viewRight: boolean;
  insertRight: boolean;
  updateRight: boolean;
  deleteRight: boolean;
  limitedPrint: number;
}

export interface UserStatus {
  statusId: number;
  statusName: string;
}
