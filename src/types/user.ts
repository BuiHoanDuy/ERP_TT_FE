export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface User {
  avatarUrl: string;
  id: string;
  userName: string;
  email: string;
  displayName: string;
  phone: string;
  isEmailConfirm: boolean;
  isPhoneConfirm: boolean;
  status: string;
  mustChangePassword: boolean;
  passwordExpiredOn: string | null;
  role: string;
  roleName?: string;
  createdBy: string;
  createdOn: string;
  updatedAt: string;
  updatedBy: string;
}

export interface UserFormData {
  userName: string;
  displayName: string;
  email: string;
  phone?: string;
}

export interface CreateUserFormData {
  Id: string;
  UserName: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  fullName: string;
  role: "admin" | "user" | "manager";
  departmentId: string;
  password: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface UpdateUserInfoData {
  UserName: string;
  Email: string;
  fullName: string;
  role: "admin" | "user" | "manager";
  departmentId: string;
  isActive: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface UpdateUserPasswordData {
  currentPassword: string;
  newPassword: string;
}

// Mock data for roles
export const MOCK_ROLES: Role[] = [
  {
    id: "1",
    name: "Admin",
    description: "Full system access",
    permissions: ["read", "write", "delete", "manage_users", "manage_roles"],
  },
  {
    id: "2",
    name: "User",
    description: "Regular user access",
    permissions: ["read", "write"],
  },
  {
    id: "3",
    name: "Viewer",
    description: "Read-only access",
    permissions: ["read"],
  },
];
