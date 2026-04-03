import { create } from "zustand";

const DEFAULT_ORDER_SESSION: OrderSession = {
  customerAmount: 0,
  redeemed: { used: 0, amount: 0 },
  payments: [],
};

import { POS_CONFIG } from "@/app/(pos)/constants/pos-constants";
import type { DeliveryInfoFormValues } from "@/utils/validation";

const POINTS_TO_VND_RATE = POS_CONFIG.POINTS_TO_VND_RATE;

type OrderSession = {
  customerId?: string;
  selectedCustomer?: {
    id: string;
    name?: string;
    phoneNumber?: string;
    address?: string | null;
  };
  deliveryInfo?: DeliveryInfoFormValues;
  customerAmount: number;
  redeemed: { used: number; amount: number };
  payments: Array<{ method: string; amount: number }>;
};

type PosUiState = {
  activeOrderId: string;
  orders: Record<string, OrderSession>;
  setActiveOrder: (id: string) => void;
  setCustomerId: (id?: string) => void;
  setSelectedCustomer: (customer?: {
    id: string;
    name?: string;
    phoneNumber?: string;
    address?: string | null;
  }) => void;
  createOrder: (id: string) => void;
  setCustomerAmount: (amount: number) => void;
  redeemPoints: (points: number) => void;
  cancelRedeem: () => void;
  setPayments: (payments: Array<{ method: string; amount: number }>) => void;
  clearPayments: () => void;
  setDeliveryInfo: (info?: DeliveryInfoFormValues) => void;
  getDeliveryPayload: () =>
    | {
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
      }
    | undefined;
};

const getCurrentOrder = (state: PosUiState): OrderSession =>
  state.orders[state.activeOrderId] || DEFAULT_ORDER_SESSION;

const updateCurrentOrder = (
  state: PosUiState,
  updates: Partial<OrderSession>
): Record<string, OrderSession> => ({
  ...state.orders,
  [state.activeOrderId]: { ...getCurrentOrder(state), ...updates },
});

const createOrderSession = (): OrderSession => ({
  ...DEFAULT_ORDER_SESSION,
});

export const usePosUiStore = create<PosUiState>((set, get) => ({
  activeOrderId: "1",
  orders: { "1": { ...DEFAULT_ORDER_SESSION } },

  setActiveOrder: (id) => set({ activeOrderId: id }),

  setCustomerId: (id) => {
    const state = get();
    set({ orders: updateCurrentOrder(state, { customerId: id }) });
  },

  setSelectedCustomer: (customer) => {
    const state = get();
    set({ orders: updateCurrentOrder(state, { selectedCustomer: customer }) });
  },

  createOrder: (id) => {
    const state = get();
    if (state.orders[id]) return;
    set({
      orders: { ...state.orders, [id]: createOrderSession() },
      activeOrderId: id,
    });
  },

  setCustomerAmount: (amount) => {
    const state = get();
    const safeAmount = Math.max(0, Number(amount) || 0);
    set({ orders: updateCurrentOrder(state, { customerAmount: safeAmount }) });
  },

  redeemPoints: (points) => {
    const state = get();
    const safePoints = Math.max(0, Number(points) || 0);
    const amount = safePoints * POINTS_TO_VND_RATE;
    set({
      orders: updateCurrentOrder(state, {
        redeemed: { used: safePoints, amount },
      }),
    });
  },

  cancelRedeem: () => {
    const state = get();
    set({
      orders: updateCurrentOrder(state, {
        redeemed: { used: 0, amount: 0 },
      }),
    });
  },

  setPayments: (payments) => {
    const state = get();
    set({ orders: updateCurrentOrder(state, { payments }) });
  },

  clearPayments: () => {
    const state = get();
    set({ orders: updateCurrentOrder(state, { payments: [] }) });
  },

  setDeliveryInfo: (info) => {
    const state = get();
    set({ orders: updateCurrentOrder(state, { deliveryInfo: info }) });
  },
  getDeliveryPayload: () => {
    const state = get();
    const info = getCurrentOrder(state).deliveryInfo;
    if (!info) return undefined;
    const ward = (info as any).ward as string | undefined;
    const area = (info as any).area as string | undefined; // khu vực/quận huyện
    const province = (info as any).province as string | undefined; // tỉnh/thành phố
    const fullAddress = [info.address, ward, area, province]
      .filter((v) => !!v && String(v).trim().length > 0)
      .join(", ");
    return {
      isDelivery: true,
      deliveryServiceName: info.shippingUnit || "Giao hàng tự liên hệ",
      deliveryBy: info.shipper,
      deliveryAddress: fullAddress || info.address,
      contactName: info.receiverName,
      contactPhone: info.receiverPhone,
      deliveryTime: info.deliveryDate
        ? new Date(info.deliveryDate as any).toISOString()
        : undefined,
      freight: Number(info.shippingFee || 0),
      note: info.note,
    };
  },
}));

export const useActiveOrderId = () => usePosUiStore((s) => s.activeOrderId);

export const useActiveOrder = () => usePosUiStore((s) => getCurrentOrder(s));

export const useActiveCustomerId = () =>
  usePosUiStore((s) => getCurrentOrder(s).customerId);

export const useActiveCustomerAmount = () =>
  usePosUiStore((s) => getCurrentOrder(s).customerAmount);

export const useActiveRedeemedPoints = () =>
  usePosUiStore((s) => getCurrentOrder(s).redeemed);

export const useActivePayments = () =>
  usePosUiStore((s) => getCurrentOrder(s).payments);

export const useActiveOrderData = () =>
  usePosUiStore((s) => ({
    orderId: s.activeOrderId,
    customerId: getCurrentOrder(s).customerId,
    customerAmount: getCurrentOrder(s).customerAmount,
    redeemed: getCurrentOrder(s).redeemed,
  }));

export const useSetActiveOrder = () => usePosUiStore((s) => s.setActiveOrder);
export const useSetCustomerId = () => usePosUiStore((s) => s.setCustomerId);
export const useCreateOrder = () => usePosUiStore((s) => s.createOrder);
export const useSetCustomerAmount = () =>
  usePosUiStore((s) => s.setCustomerAmount);
export const useRedeemPoints = () => usePosUiStore((s) => s.redeemPoints);
export const useCancelRedeem = () => usePosUiStore((s) => s.cancelRedeem);
export const useSetPayments = () => usePosUiStore((s) => s.setPayments);
export const useClearPayments = () => usePosUiStore((s) => s.clearPayments);
export const useSetDeliveryInfo = () => usePosUiStore((s) => s.setDeliveryInfo);
export const useGetDeliveryPayload = () =>
  usePosUiStore((s) => s.getDeliveryPayload);
