import { useCallback } from "react";
import { usePosCart } from "../cart/cart-context";
import { useDiscountLogic } from "../discount/use-discount-logic";
import { usePromotionLogic } from "../promotion/use-promotion-logic";
import { PosCartItemInput } from "@/app/(pos)/types/cart/pos-cart";
import type {
  SelectedOption,
  ProductInfo,
} from "@/app/(pos)/types/product-detail";

export const useProductDetailLogic = () => {
  const { state, dispatch } = usePosCart();
  const { items } = state;
  const { applyDiscount } = useDiscountLogic();
  const { applyPromotion } = usePromotionLogic();

  const addItem = useCallback(
    (item: PosCartItemInput) => {
      dispatch({ type: "ADD_ITEM", payload: item });
    },
    [dispatch]
  );

  const updateQuantityByProductCode = useCallback(
    (productCode: string, quantity: number, isGift: boolean = false) => {
      dispatch({
        type: "UPDATE_QUANTITY_BY_PRODUCT_CODE",
        payload: { productCode, quantity, isGift },
      });
    },
    [dispatch]
  );

  const createBaseItem = useCallback(
    (productInfo: ProductInfo, quantity: number): PosCartItemInput => ({
      id: productInfo.id,
      name: productInfo.name,
      productCode: productInfo.productCode || productInfo.sku,
      unit: productInfo.unit,
      quantity,
      price: productInfo.price,
      discount: 0,
      thumbnailUrl: productInfo.thumbnailUrl,
      barcode: productInfo.barcode,
      productId: productInfo.productId,
    }),
    []
  );

  const handleAddNormalItem = useCallback(
    (productInfo: ProductInfo) => {
      const baseItem = createBaseItem(productInfo, 1);
      addItem(baseItem);
    },
    [createBaseItem, addItem]
  );

  const handleApplyPromotion = useCallback(
    (productInfo: ProductInfo, promotion: any) => {
      applyPromotion(productInfo, promotion);
    },
    [applyPromotion]
  );

  const handleApplyDiscount = useCallback(
    (productInfo: ProductInfo, discount: any) => {
      applyDiscount(productInfo, discount);
    },
    [applyDiscount]
  );

  const handleApply = useCallback(
    (
      product: any,
      productInfo: ProductInfo,
      selected: SelectedOption,
      onOpenChange: (open: boolean) => void,
      onApply: (product: any) => void
    ) => {
      if (!product || !productInfo) return;

      if (!selected) {
        const normal = items.find(
          (i) =>
            i.productCode === productInfo.sku &&
            !i.isGift &&
            !(i as any).promotionInfo &&
            !(i as any).discountId
        );

        const appliedItems = items.filter(
          (i) =>
            i.productCode === productInfo.sku &&
            !i.isGift &&
            ((i as any).promotionInfo || (i as any).discountId)
        );
        appliedItems.forEach(() => {});
        if (!normal) {
          handleAddNormalItem(productInfo);
        }
      } else if (selected.group === "promo") {
        handleApplyPromotion(productInfo, selected.promotion);
      } else if (selected.group === "discount") {
        handleApplyDiscount(productInfo, selected.discount);
      }

      onOpenChange(false);
      onApply(product);
    },
    [
      items,
      dispatch,
      handleAddNormalItem,
      updateQuantityByProductCode,
      handleApplyPromotion,
      handleApplyDiscount,
    ]
  );

  return {
    handleApply,
    updateQuantityByProductCode,
  };
};
