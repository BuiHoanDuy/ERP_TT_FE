import { SortDirection } from "@tanstack/react-table";
import { BaseSearchRequest, PaginatedResponse } from "./response";
import { Code } from "./code";

export interface Customer {
  id: string;
  customerCode?: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  taxCode?: string;
  contactPerson?: string;
  customerGroup?: string; // WHOLESALE | RETAIL | VIP ...
  rank?: string; // GOLD | SILVER | BRONZE ...
  customerType?: string; // BUSINESS | INDIVIDUAL ...
  debtLimit?: number;
  note?: string;
  status?: string; // ACT/INA or similar
  createdOn?: string;
  createdBy?: string;
  modifiedOn?: string;
  updatedBy?: string;
}

export interface CustomerFormData {
  name: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  taxCode?: string;
  contactPerson?: string;
  customerGroup?: string;
  customerType?: string;
  debtLimit?: number;
  note?: string;
  status?: string;
}

export interface CustomerRank {
  Id: string;
  Code: string;
  Value?: string;
  ValueType?: string;
  Quantity?: string;
  Description?: string;
  Title?: string;
  CreateOn: string;
  CodeTypeId: string;
}

export interface CustomerRankBody {
  code: string;
  description: string;
  displayAs: string;
  sequence?: number;
  value?: string;
  valueType?: string;
}

export interface CustomerRes extends BaseSearchRequest {
  keyword?: string;
}

export interface CustomerRankMember {
  customerId?: string;
  customerName: string;
  year?: number;
  points: number;
  lastUpdatedAt?: string;
  note?: string;
}

export interface CustomerGroupSearchRequest extends BaseSearchRequest {}

export interface CustomerGroup {
  id?: string;
  code: string;
  displayAs: string;
  description?: string;
  sequence?: number;
  totalCustomer?: number;
  status?: string;
}

export interface CustomerGroupFormData {
  code: string;
  displayAs: string;
  description?: string;
  sequence?: number;
}

export type CustomerGroupDetailItem = {
  name: string | null;
  phone: string | null;
  email: string | null;
};

export interface CustomerGroupDetailResponse
  extends PaginatedResponse<CustomerGroupDetailItem> {
  displayAs: string;
}

// Customer Address History
export interface CustomerAddress {
  id: string;
  address: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

// Customer Company History
export interface CustomerCompany {
  id: string;
  name: string;
  address?: string;
  email?: string;
  phoneNumber?: string;
}

// Customer Loyalty History
export interface CustomerLoyalty {
  id: string;
  loyaltyPoints: number;
  rank?: string;
  year: number;
  transactionDate: string;
  transactionType: "EARN" | "REDEEM";
  amount: number;
  description: string;
}

export interface CustomerLoyaltySearchRequest extends BaseSearchRequest {
  fromDate?: string;
  toDate?: string;
  year?: string[];
  transactionTypes?: string[];
}

export type Nullable<T> = T | null;

export interface CustomerListController {
  ui: {
    isLoading: boolean;
    isCreateModalOpen: boolean;
    setIsCreateModalOpen: (open: boolean) => void;
    isDeleteModalOpen: boolean;
    customerToDelete: Nullable<Customer>;
    handleConfirmDelete: () => Promise<void>;
    handleCancelDelete: () => void;
  };
  data: {
    customers: Customer[];
    total: number;
    customerGroups: Code[];
    customerRanks: Code[];
  };
  actions: {
    handleCreate: (payload: CustomerFormData) => Promise<void>;
    handleEdit: (customer: Customer) => void;
    handleViewChildren: (customer: Customer) => void;
    openDelete: (customer: Customer) => void;
  };
  table: {
    pageNum: number;
    pageSize: number;
    sortBy: string;
    sortDirection: SortDirection;
  };
  mutationState: {
    isCreating: boolean;
    isDeleting: boolean;
  };
}

export interface SortState {
  sortBy: string;
  sortDirection: SortDirection;
}
