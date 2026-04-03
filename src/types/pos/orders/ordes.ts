import { BaseResponse } from "@/types/response";

export type CheckoutItem = {
  productId: string;
  quantity: number;
  promotionId?: string;
  discountId?: string;
};

export type CheckoutPayment = {
  method: string;
  amount: number;
};

export interface CheckoutRequest {
  shopId: string;
  employeeId: string;
  sessionId?: string;
  customerId?: string;
  items: CheckoutItem[];
  payment: CheckoutPayment[];
  discounts?: Array<{
    productId: string;
    promotionId?: string;
    discountId?: string;
  }>;
  voucherId?: string;
  pointsToRedeem?: number;
  delivery?: {
    isDelivery: boolean;
    deliveryServiceName?: string;
    deliveryServiceId?: string;
    deliveryBy?: string;
    deliveryAddress?: string;
    contactName?: string;
    contactPhone?: string;
    deliveryTime?: string;
    freight?: number;
    note?: string;
  };
}

export interface CheckoutResponseData {
  orderId: string;
  orderCode?: string;
}

export interface CheckoutResponse extends BaseResponse<CheckoutResponseData> {}
