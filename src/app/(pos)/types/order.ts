import { PosCartItem } from "./cart/pos-cart";

export interface Order {
  id: string;
  name: string;
}

export interface CustomerInfo {
  id?: string;
  name?: string;
  phone?: string;
  points?: number;
}

export interface PaymentInfo {
  method: string;
  amount: number;
}

export interface OrderData {
  cartItems: PosCartItem[];
  orderDiscount: number;
  customerInfo?: CustomerInfo;
  paymentInfo?: PaymentInfo;
}
