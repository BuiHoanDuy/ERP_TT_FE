import { BaseSearchRequest } from "./response";

export interface productPrice {
  Id: string;
  ProductId: string;
  Name: string;
  Category: string;
  ApplyOn: Date;
  Currency?: string;
  ApplyFor?: number;
  Note?: string;
  Status?: string;
  CreatedOn?: Date;
  ThumbnailUrl?: string;
}

export interface ProductPriceById {
  Id: string;
  ProductId: string;
  Name: string;
  Category: string;
  ApplyOn: Date;
  Currency?: string;
  ApplyFor?: string;
  Note?: string;
  Status?: string;
  UnitPriceBT: number;
  UnitPriceAT: number;
  TaxAmt: number;
  TaxRate: number;
  CreatedOn: Date;
  CreatedBy: string;
}

export interface CreateProductPriceRequest {
  ProductId: string;
  Name: string;
  Category: string;
  ApplyOn: string;
  Currency?: string;
  ApplyFor: string;
  UnitPriceBT: number;
  UnitPriceAT: number;
  TaxAmt: number;
  TaxRate: number;
  Note?: string;
  Status: string;
  CreatedOn: string;
  CreatedBy: string;
}

export interface ProductPriceRequest extends BaseSearchRequest {
  Currency?: string;
  ApplyFor?: string;
  Status?: string;
  categoryId?: string;
  startDateFrom?: string;
  startDateTo?: string;
}
