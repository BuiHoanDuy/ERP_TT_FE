import { BaseSearchRequest } from "./request";

export interface GetSuppliers {
  Id: number;
  Name: string;
  SupplierGroup: string;
  SupplierType: string;
  Note: string | null;
  CreatedOn: string;
  Status: string;
  Address?: string | null;
  Email?: string | null;
  PhoneNumber?: string | null;
  TaxCode?: string | null;
  ContactPerson?: string | null;
  OrganizationId?: number | null;
  DebtLimit?: number | null;
  CreatedBy?: string | null;
  ModifiedOn?: string | null;
  ModifiedBy?: string | null;
}

export interface SupplierGroup {
  Id: string;
  Code: string;
  Quantity?: string;
  Description?: string;
  Title?: string;
  CreateOn: string;
  CodeTypeId: string;
}

export interface SupplierGroupBody {
  Code: string;
  Description: string;
  DisplayAs: string;
  CodeTypeId: string;
}

export interface SupplierType {
  Id: string;
  Code: string;
  Quantity?: string;
  Description?: string;
  Title?: string;
  CreateOn: string;
  CodeTypeId: string;
  SupplierCount?: number;
}

export interface SupplierBase {
  Id?: string;
}

export interface Supplier extends SupplierBase {
  Name: string;
  TaxCode: string;
  Address: string;
  ContactPerson: string;
  SupplierGroup: string;
  Email?: string;
  PhoneNumber?: string;
  SupplierType?: string;
  DebtLimit: number;
  Note?: string;
  Status: string;
  SupplierCode: string;
}

export interface CreateSupplier {
  Name: string;
  TaxCode: string;
  Address: string;
  ContactPerson: string;
  PhoneNumber: string;
  Email?: string;
  SupplierGroup?: string;
  SupplierType?: string;
  DebtLimit: number;
  Note?: string;
  SupplierCode: string;
}

export interface UpdateSupplier {
  Name: string;
  TaxCode: string;
  Address: string;
  ContactPerson: string;
  PhoneNumber: string;
  Email?: string;
  SupplierGroup?: string;
  SupplierType?: string;
  DebtLimit: number;
  Note?: string;
  SupplierCode: string;
}

export interface SupplierRes extends BaseSearchRequest {
  keyword?: string;
  Id?: string;
  Name?: string;
  supplierGroup?: string;
}
