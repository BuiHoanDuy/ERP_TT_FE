export type Role = {
  id: string;
  name: string;
  description?: string;
  userCount?: number;
  status: string;
  createdBy?: string;
  createdOn?: string;
  isActive?: boolean;
  isSystemRole?: boolean;
};
export interface RoleFormData {
  name: string;
  description?: string;
  userCount?: number;
  status: string;
  createdBy?: string;
  createdOn?: string;
  isActive?: boolean;
}
export type GetRolesRequest = {
  search?: string;
  searchBy?: string;
  pageNum?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: string;
  status?: string;
  isSystemRole?: string;
  shouldGetAll?: boolean;
};

export type GetRolesResponse = {
  data: Role[];
  total: number;
};

export type RolesTableProps = {
  filterIsSystemRole?: string;
  search?: string;
};

export type CreateRoleRequest = {
  name: string;
};

export type UpdateRoleRequest = {
  id: string;
  data: Partial<Role>;
};
