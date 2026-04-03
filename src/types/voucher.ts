import { BaseSearchRequest } from "./response";

export interface VoucherBase {
  id?: string;
}

export interface Voucher extends VoucherBase {
  code: string;
  voucherType: string;
  description: string;
  forCustomerId: number[];
  discountType: string;
  discountValue: number;
  minOrderValue: number;
  validFrom: string;
  validTo: string;
  status: string;
  maxUsage?: number;
  note?: string;
  canApplyPromotionId: number[];
  createdBy: string;
  createdOn: string;
  updatedAt: string;
  updatedBy: string;
  hasUsage?: boolean;
}

export interface VoucherHistory {
  voucherCode: string;
  customerName: string;
  orderCode: string;
  note?: string;
  usedDate: string;
  createdOn: string;
  createdBy: string;
}

export interface GetVoucherHistoryRequest extends BaseSearchRequest {
  id: string;
}

export interface GetVouchersRequest extends BaseSearchRequest {
  validFrom?: string;
  validTo?: string;
}

export interface CreateVoucherBody {
  code: string;
  discountType: string;
  description: string;
  forCustomerId: number[];
  discountValue: number;
  minOrderValue: number;
  validFrom: string;
  validTo: string;
  maxUsage: number;
}

export interface UpdateVoucherBody {
  code?: string;
  discountType?: string;
  description?: string;
  forCustomerId?: number[];
  discountValue?: number;
  minOrderValue?: number;
  validFrom?: string;
  validTo?: string;
  maxUsage?: number;
}
