export interface BaseRequestBody {
  // Base request body properties can be added here if needed
}

export interface BaseSearchRequest extends BaseRequestBody {
  pageNum?: number;
  pageSize?: number;
  search?: string;
  searchBy?: string;
  sortBy?: string;
  sortDirection?: string;
  status?: string;
}

export interface UserSearchRequest extends BaseSearchRequest {
  // No additional properties needed - using standard search pattern
}

export interface RoleSearchRequest extends BaseSearchRequest {
  // No additional properties needed - using standard search pattern
}

export interface FunctionSearchRequest extends BaseSearchRequest {
  module?: string;
  category?: string;
  level?: number;
  pid?: string;
}
