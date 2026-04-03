import { PosCartItem } from "../../types/cart/pos-cart";
import { PROMOTION_TYPES } from "@/app/(pos)/constants/discount";

export interface CartSummary {
  subtotal: number;
  totalDiscount: number;
  totalQuantity: number;
}

const isDiscountItem = (item: PosCartItem): boolean => {
  return !!(
    item.minQuantity &&
    item.discountValue &&
    item.discountType &&
    !item.promotionType
  );
};

const isMinQuantityMet = (item: PosCartItem): boolean => {
  return !item.minQuantity || item.quantity >= item.minQuantity;
};

const calculateItemTotal = (item: PosCartItem): number => {
  if (item.isGift) return 0;

  if (isDiscountItem(item)) {
    const unit = isMinQuantityMet(item)
      ? item.price
      : item.originalPrice || item.price;
    return unit * item.quantity;
  }

  switch (item.promotionType) {
    case PROMOTION_TYPES.PRODUCT_DISCOUNT:
      return item.price * item.quantity - item.discount * item.quantity;
    case PROMOTION_TYPES.BUY_X_GET_Y:
      return item.price * item.quantity;
    default:
      return item.price * item.quantity - (item.discount || 0);
  }
};

const calculateItemDiscount = (item: PosCartItem): number => {
  if (item.isGift) return 0;

  switch (item.promotionType) {
    case PROMOTION_TYPES.DISCOUNT:
      return item.discount * item.quantity;
    case PROMOTION_TYPES.PRODUCT_DISCOUNT:
      return item.discount * item.quantity;
    case PROMOTION_TYPES.BUY_X_GET_Y:
      return item.discount;
    default:
      return item.discount;
  }
};

export function calculateCartSummary(items: PosCartItem[]): CartSummary {
  const subtotal = items.reduce(
    (sum, item) => sum + calculateItemTotal(item),
    0
  );
  const totalDiscount = items.reduce(
    (sum, item) => sum + calculateItemDiscount(item),
    0
  );
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    subtotal,
    totalDiscount,
    totalQuantity,
  };
}

export function calculateVAT(subtotal: number, vatRate: number = 0.05): number {
  return subtotal * vatRate;
}

export function calculateFinalTotal(
  subtotal: number,
  vat: number,
  orderDiscount: number
): number {
  return subtotal + vat - orderDiscount;
}
