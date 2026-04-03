export type SortDirection = "asc" | "desc";

export interface GetCustomersRequest {
  pageNum: number;
  pageSize: number;
  search?: string;
  searchBy?: string;
  sortBy: string;
  sortDirection: SortDirection;
  status?: string;
  customerGroup?: string;
  customerRank?: string;
  fromDate?: string;
  toDate?: string;
  fromDateModified?: string;
  toDateModified?: string;
}
