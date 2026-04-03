import { BaseResponse, BaseSearchRequest, PaginatedResponse } from "./response";
import { Product } from "./product";

/** discount base request */
export interface DiscountsBaseRequest extends BaseSearchRequest {
  validFrom?: string;
  validTo?: string;
  discountType?: string;
  status?: string;
  name?: string;
  productName?: string;
}

export interface CreateDiscountRequest {
  id: string;
  name: string;
  productId: string;
  description: string;
  discountValue: number;
  discountType: string;
  minQuantity: number;
  note: string;
  validFrom: string;
  validTo?: string;
  createdBy: string;
  createdOn: string;
}

export interface UpdateDiscountRequest {
  id: string;
  name: string;
  description: string;
  discountValue: number;
  discountType: string;
  minQuantity: number;
  note: string;
  productId: string;
  validFrom: string;
  validTo?: string;
  modifiedBy: string;
}

export interface GetAllDiscountsBaseRequest extends DiscountsBaseRequest {}

/** discount base response */

export interface Discount {
  id: string;
  name: string;
  discountType: string;
  discountValue: number;
  description: string;
  minQuantity: number;
  validFrom: Date;
  validTo: Date;
  status: string;
  note: string;
  createdBy: string;
  createdOn: Date;
  modifiedBy: string;
  modifiedOn: Date;
  product: Product | null;
  usageCount: number;
}

// Type for table display
export interface DiscountData {
  id: string;
  name: string;
  discountType: {
    name: string;
    code: string;
  };
  discountValue: number;
  usageCount: number;
  description: string;
  minQuantity: number;
  validFrom: string;
  validTo: string;
  status: {
    name: string;
    code: string;
  };
  note: string;
  createdBy: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
  product: Product | null;
  productName?: string;
}

export interface GetAllDiscountsResponse extends PaginatedResponse<Discount> {}
export interface CreateDiscountResponse extends BaseResponse<Discount> {}
export interface UpdateDiscountResponse extends BaseResponse<Discount> {}
