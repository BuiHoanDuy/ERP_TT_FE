export interface CategoryData {
  id: string;
  name: string;
  categoryCode: string;
  pid: string | null | "";
  description?: string;
  note?: string;
  level: number;
  status: string;
  createdBy?: string;
  createdOn?: string;
  modifiedBy?: string;
  modifiedOn?: string;
}

export interface CategoryCreateRequest {
  name: string;
  categoryCode: string;
  pid?: string | null;
  description?: string;
  note?: string;
}

export interface CategoryUpdateRequest {
  name: string;
  categoryCode: string;
  pid?: string | null;
  description?: string;
  note?: string;
  status?: string;
  // level is handled by backend automatically
}

export interface CategoryListFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
  level?: number;
}
