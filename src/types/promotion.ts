import { BaseSearchRequest } from "./request";

export interface PromotionBase {
  Id?: string;
}
export interface Promotion extends PromotionBase {
  Name: string;
  PromotionType: string;
  BenefitValue: string;
  BenefitType: string;
  SaleChannel: string;
  ValidFrom: string;
  ValidTo?: string;
  Status?: string;
  CreatedBy: string;
  CreatedOn: string;
  RemainingUses?: number;
  MaxUsage?: number;
  Description?: string;
  MaxUsagePerCustomer?: number;
  Note?: string;
  Conditions?: string;
  HasDetails?: boolean;
}

export interface GetPromotionsRequest extends BaseSearchRequest {
  applyDate?: string;
  saleChannel?: string;
  promotionType?: string;
}

export interface CreatePromotionBody {
  Name: string;
  PromotionType: string;
  BenefitValue: number;
  BenefitType: string;
  SaleChannel: string;
  ValidFrom: string | undefined;
  ValidTo: string | undefined;
  RemainingUses?: number;
  MaxUsage?: number;
  Description?: string;
}

export type UpdatePromotionBody = CreatePromotionBody;
