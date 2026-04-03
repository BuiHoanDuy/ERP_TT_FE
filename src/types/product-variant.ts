import type { BaseSearchRequest } from "./response";

// Backend: ProductVariantItem
export interface ProductVariantItem {
  id: string;
  productId: string | null;
  attribute: string | null;
  value: string | null;
  note: string | null;
  status: string | null;
  createdOn: string | null;
  createdBy: string | null;
  modifiedOn: string | null;
  modifiedBy: string | null;
}

// Backend: BaseListRequest (fields are identical to our BaseSearchRequest)
export interface ListProductVariantsRequest extends BaseSearchRequest {
  productId?: string;
}

export interface CreateProductVariantRequest {
  productId?: string;
  attribute?: string;
  value?: string;
  note?: string;
  status?: string;
}

export interface UpdateProductVariantRequest {
  productId?: string;
  attribute?: string;
  value?: string;
  note?: string;
  status?: string;
}
