import { BaseSearchRequest } from "./response";

export interface Order {
  id: string;
  customerId: string;
  employeeId: string;
  orderDate: string;
  channel: string;
  shopId: string;
  freight: number;
  subtotalBT: number;
  discountBT: number;
  discountType?: string;
  discountId: string;
  totalTax: number;
  totalAT: number;
  currency: string;
  note?: string;
  status: string;
  shippingStatus: string;
  paymentStatus: string;
  createdOn: string;
  createdBy: string;
  modifiedOn?: string;
  modifiedBy?: string;
  orderCode: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productCode: string;
  productName: string;
  quantity: number;
  priceBT: number;
  totalBT: number;
  discountType?: string;
  discountBT: number;
  tax: number;
  totalAT: number;
  note?: string;
  status: string;
}

export interface OrderDetail {
  id: string;
  customerId: string;
  employeeId: string;
  orderDate: string;
  channel: string;
  shopId: string;
  freight: number;
  subtotalBT: number;
  discountBT: number;
  discountType?: string;
  discountId: string;
  totalTax: number;
  totalAT: number;
  currency: string;
  note?: string;
  status: string;
  shippingStatus: string;
  paymentStatus: string;
  createdOn: string;
  createdBy: string;
  modifiedOn?: string;
  modifiedBy?: string;
  items: OrderItem[];
}

export interface OrderSearchRequest {
  pageNum?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
  searchBy?: string;
  status?: string;
}

export interface OrderFormData {
  orderCode: string;
  orderDate: string;
  totalAmount: number;
  paymentStatus: string;
  deliveryStatus: string;
  notes?: string;
  hasVAT: boolean;
  customerId: string;
}

export interface OrderDisplay {
  orderCode: string;
  customerName: string;
  createdOn: string;
  productQuantity: number;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: number;
  phoneNumber: string;
  currency: string;
}

export interface GetOrdersRequese extends BaseSearchRequest {
  dateFrom?: string;
  dateTo?: string;
}

export interface SummaryOrders {
  month: number;
  totalAmount: TotalAmount[];
}

export interface TotalAmount {
  amountVND: number;
  amountUSD: number;
  status: string;
  quantityOrder: number;
}
