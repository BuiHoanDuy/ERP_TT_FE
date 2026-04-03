import { BaseSearchRequest } from "./response";

export interface Product {
  id: string;
  productCode: string;
  name: string;
}

export interface ProductForSelect {
  Id: string;
  ThumbnailUrl?: string | null;
  ProductCode?: string | null;
  Name: string;
  Price: number;
  Currency: string;
}

export interface GetAllProductsResponse extends BaseSearchRequest {}

export interface ProductEntity {
  id: string;
  productCode: string | null;
  productType: string | null;
  categoryId: string[] | null;
  childrenIds: string[] | null;
  childrenQuantities: number[] | null;
  priceId: string | null;
  name: string;
  description: string | null;
  sku: string | null;
  barcode: string | null;
  uom: string | null;
  note: string | null;
  status: string | null;
  createdOn: Date;
  createdBy: string | null;
  modifiedOn: string | null;
  modifiedBy: string | null;
  thumbnailUrl: string | null;
  imageUrls: string[] | null;
  unitPriceBT?: string | null;
  unitPriceAT?: string | null;
  currency?: string | null;
  taxRate?: string | null;
  taxAmt?: string | null;
  promotionalPrice?: string | null;
  promotionName?: string | null;
  promotionType?: string | null;
  benefitType?: string | null;
  benefitValue?: string | null;
}

export interface Product {
  id: string;
  productCode: string;
  productType: string;
  categoryId: string[];
  childrenIds: string | null;
  childrenQuantities: string | null;
  priceId: string | null;
  name: string;
  description: string | null;
  sku: string;
  barcode: string;
  uom: string;
  uomDescription: string;
  note: string | null;
  status: string;
  createdOn: string;
  createdBy: string;
  modifiedOn: string | null;
  modifiedBy: string | null;
  unitPriceBT: string | null;
  unitPriceAT: string | null;
  currency: string | null;
  taxRate: string | null;
  taxAmt: string | null;
  promotionalPrice: string | null;
  promotionName: string | null;
  promotionType: string | null;
  benefitType: string | null;
  benefitValue: string | null;
  thumbnailUrl: string;
  imageUrls: string[];
}

export interface ProductSearchParams {
  pageNum: number;
  pageSize: number;
  search?: string;
  productType?: string | string[];
  categoryId?: string;
  status?: string | string[];
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortDirection?: string;
}

export type ProductFormData = FormData;
