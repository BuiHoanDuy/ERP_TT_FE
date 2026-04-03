export type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export type Function = {
  id?: string; // This is the key difference for FunctionFormData
  name: string;
  code: string;
  description?: string;
  module?: string;
  category?: string;
  pid?: string;
  level?: number;
  status: "ACT" | "INA" | "PND" | "DEL" | "BAN";
  createdby?: string;
  createdOn?: string;
  modifiedOn?: string;
  modifiedBy?: string;
};

export type FunctionUpdateFormData = {
  name: string;
  code: string;
  description?: string;
  module?: string;
  category?: string;
  status: "ACT" | "INA" | "PND" | "DEL" | "BAN";
};

export type FunctionFormData = FunctionUpdateFormData & {
  pid?: string;
  level?: number;
};

export interface PaginatedResponse<T> {
  data: T[]; // The array of actual items
  pagination: {
    totalItems: number;
    currentPage: number;
    itemsPerPage: number;
    totalPages: number;
  };
}
