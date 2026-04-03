import { useCallback } from "react";
import { usePosCart } from "../cart/cart-context";
import { PosCartItemInput } from "@/app/(pos)/types/cart/pos-cart";
import { DISCOUNT_TYPES } from "@/app/(pos)/constants/discount";
import { formatCurrency } from "@/app/(pos)/utils/formatting/format";
import type {
  ApiDiscount,
  ProductInfo,
} from "@/app/(pos)/types/product-detail";

interface DiscountCalculationResult {
  finalPrice: number;
  discountAmount: number;
  totalDiscountAmount: number;
  finalTotalPrice: number;
}

export const useDiscountLogic = () => {
  const { state, dispatch } = usePosCart();
  const {} = state;

  const calculateDiscountPrice = useCallback(
    (
      originalPrice: number,
      quantity: number,
      discountValue: number,
      discountType: string
    ): DiscountCalculationResult => {
      const isPercentage = discountType === DISCOUNT_TYPES.PERCENTAGE;

      const finalPrice = isPercentage
        ? originalPrice * (1 - discountValue / 100)
        : originalPrice - discountValue;

      const discountAmount = originalPrice - finalPrice;
      const finalTotalPrice = finalPrice * quantity;
      const totalDiscountAmount = discountAmount * quantity;

      return {
        finalPrice,
        discountAmount,
        totalDiscountAmount,
        finalTotalPrice,
      };
    },
    []
  );

  const createDiscountItem = useCallback(
    (
      productInfo: ProductInfo,
      discount: ApiDiscount,
      finalPrice: number,
      discountAmount: number
    ): PosCartItemInput => ({
      id: productInfo.id,
      name: productInfo.name,
      productCode: productInfo.sku,
      unit: productInfo.unit,
      quantity: discount.minQuantity,
      price: finalPrice,
      discount: discountAmount,
      badgeText: `${discount.name} (${discount.discountType === DISCOUNT_TYPES.PERCENTAGE ? `-${discount.discountValue}%` : `-${formatCurrency(discount.discountValue)}/kg`})`,
      originalPrice: productInfo.price,
      discountValue: discount.discountValue,
      discountType:
        discount.discountType === DISCOUNT_TYPES.PERCENTAGE
          ? "percent"
          : "fixed",
      minQuantity: discount.minQuantity,
      thumbnailUrl: productInfo.thumbnailUrl,
      barcode: productInfo.barcode,
      productId: productInfo.productId,
      discountId: (discount as any).id,
    }),
    []
  );

  const applyDiscount = useCallback(
    (productInfo: ProductInfo, discount: ApiDiscount) => {
      const { finalPrice, discountAmount } = calculateDiscountPrice(
        productInfo.price,
        discount.minQuantity,
        discount.discountValue,
        discount.discountType
      );

      const discountItem = createDiscountItem(
        productInfo,
        discount,
        finalPrice,
        discountAmount
      );
      discountItem.id = `${productInfo.id}-discount-${(discount as any).id}-${Date.now()}`;
      dispatch({
        type: "ADD_ITEM",
        payload: { ...discountItem, discountId: (discount as any).id },
      });
    },
    [dispatch, calculateDiscountPrice, createDiscountItem]
  );

  return {
    applyDiscount,
    calculateDiscountPrice,
  };
};
