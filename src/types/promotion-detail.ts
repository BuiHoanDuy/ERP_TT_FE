import { BaseSearchRequest } from "./request";

export interface DisplayPromotionDetail {
  Id: string;
  ProductName: string;
  Price: number;
  Status: string;
  CreatedBy: string;
  Date: string;
  Note?: string;
  Quantity?: number;
  Currency?: string;
}

export interface PromotionDetailBody {
  PromotionId?: string;
  ProductId?: string;
  Quantity?: number;
  Price?: number;
  Note?: string;
  IsProduct?: boolean;
}

export interface GetPromotionsDetailRequest extends BaseSearchRequest {
  id?: string;
}
