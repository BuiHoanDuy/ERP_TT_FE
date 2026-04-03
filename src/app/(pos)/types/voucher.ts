export type VoucherType = "ORDER" | "CUSTOMER";
export type VoucherDiscountType = "FIXED_AMOUNT" | "PERCENTAGE";

export interface PosVoucher {
  id: string;
  code: string;
  name: string;
  voucherType: VoucherType;
  discountType: VoucherDiscountType;
  discountValue: number;
  minOrderValue: number;
  validFrom: string;
  validTo: string;
  status: string;
  maxUsage: number;
  forCustomerIds?: string[];
}

export interface GetApplicableVouchersRequest {
  orderTotal: number;
  customerId?: string;
  pageNum?: number;
  pageSize?: number;
}
