import { useCallback } from "react";
import { usePosCart } from "../cart/cart-context";
import { PosCartItemInput } from "@/app/(pos)/types/cart/pos-cart";
import { PROMOTION_TYPES, BENEFIT_TYPES } from "@/app/(pos)/constants/discount";
import type {
  ApiPromotion,
  ProductInfo,
} from "@/app/(pos)/types/product-detail";
import { useLazyGetProductByIdQuery } from "@/store/features/product/productApi";

export const usePromotionLogic = () => {
  const { dispatch } = usePosCart();
  const [triggerGetProduct] = useLazyGetProductByIdQuery();

  const addItem = useCallback(
    (item: PosCartItemInput) => {
      dispatch({ type: "ADD_ITEM", payload: item });
    },
    [dispatch]
  );

  const mapToProductInfo = useCallback(
    (product: any, price: number = 0): ProductInfo => ({
      id: product.id,
      name: product.name,
      sku: product.sku || product.productCode || product.id,
      unit: product.uom || "kg",
      price,
      thumbnailUrl: product.thumbnailUrl,
      barcode: product.barcode,
      productId: product.id,
    }),
    []
  );

  const buildGiftItem = useCallback(
    (
      giftInfo: ProductInfo,
      qty: number,
      promotion: ApiPromotion,
      parentSku: string
    ): PosCartItemInput => ({
      id: `${giftInfo.id}-gift`,
      name: `${giftInfo.name} (Hàng tặng không bán)`,
      productCode: giftInfo.sku,
      unit: giftInfo.unit,
      quantity: qty,
      price: 0,
      discount: 0,
      isGift: true,
      promotionType: PROMOTION_TYPES.BUY_X_GET_Y,
      thumbnailUrl: giftInfo.thumbnailUrl,
      barcode: giftInfo.barcode,
      productId: giftInfo.productId,
      promotionInfo: {
        id: promotion.id,
        promotionType: promotion.promotionType,
        benefitValue: promotion.benefitValue,
        requiredQuantity: promotion.productDetails.requiredQuantity,
        parentSku,
      },
    }),
    []
  );

  const fetchGiftInfo = useCallback(
    async (giftProductId: string): Promise<ProductInfo | null> => {
      const res = await triggerGetProduct(giftProductId);
      const product: any = res.data?.data;
      if (!product) return null;
      return mapToProductInfo(product, 0);
    },
    [triggerGetProduct, mapToProductInfo]
  );

  const createProductDiscountItem = useCallback(
    (
      productInfo: ProductInfo,
      promotion: ApiPromotion,
      discountAmount: number
    ): PosCartItemInput => ({
      id: productInfo.id,
      name: productInfo.name,
      productCode: productInfo.sku,
      unit: productInfo.unit,
      quantity: 1,
      price: productInfo.price,
      discount: discountAmount,
      badgeText: promotion.name,
      promotionType: PROMOTION_TYPES.PRODUCT_DISCOUNT,
      originalPrice: productInfo.price,
      discountType: String((promotion as any).benefitType || "")
        .toLowerCase()
        .includes("percent")
        ? "percent"
        : "fixed",
      thumbnailUrl: productInfo.thumbnailUrl,
      barcode: productInfo.barcode,
      productId: productInfo.productId,
      promotionInfo: {
        id: promotion.id,
        promotionType: promotion.promotionType,
        benefitValue: promotion.benefitValue,
        requiredQuantity: promotion.productDetails.requiredQuantity,
      },
    }),
    []
  );

  const applyProductDiscount = useCallback(
    (productInfo: ProductInfo, promotion: ApiPromotion) => {
      const benefitType = String((promotion as any).benefitType || "");
      let discountAmount: number;

      if (benefitType === BENEFIT_TYPES.DISCOUNT_PERCENT) {
        const percent = Math.max(
          0,
          Math.min(Number(promotion.benefitValue) || 0, 100)
        );
        discountAmount = (productInfo.price * percent) / 100;
      } else if (benefitType === BENEFIT_TYPES.DISCOUNT_AMOUNT) {
        const amount = Math.max(0, Number(promotion.benefitValue) || 0);
        discountAmount = Math.min(amount, productInfo.price);
      } else {
        discountAmount = 0;
      }

      const discountItem = createProductDiscountItem(
        productInfo,
        promotion,
        discountAmount
      );
      discountItem.id = `${productInfo.id}-promo-${promotion.id}-${Date.now()}`;
      addItem(discountItem);
    },
    [createProductDiscountItem, addItem]
  );

  const createBuyXGetYItem = useCallback(
    (
      productInfo: ProductInfo,
      promotion: ApiPromotion,
      quantity: number
    ): PosCartItemInput => {
      return {
        id: productInfo.id,
        name: productInfo.name,
        productCode: productInfo.sku,
        unit: productInfo.unit,
        quantity: quantity,
        price: productInfo.price,
        discount: 0,
        badgeText: `${promotion.name} (Mua ${promotion.productDetails.requiredQuantity} tặng ${promotion.benefitValue})`,
        promotionType: PROMOTION_TYPES.BUY_X_GET_Y,
        originalPrice: productInfo.price,
        thumbnailUrl: productInfo.thumbnailUrl,
        barcode: productInfo.barcode,
        productId: productInfo.productId,
        promotionInfo: {
          id: promotion.id,
          promotionType: promotion.promotionType,
          benefitValue: promotion.benefitValue,
          requiredQuantity: promotion.productDetails.requiredQuantity,
          productGiftId: (promotion as any)?.giftDetails?.[0]?.productId,
          giftProductIds: Array.isArray((promotion as any)?.giftDetails)
            ? ((promotion as any).giftDetails || [])
                .map((g: any) => String(g?.productId || ""))
                .filter((id: string) => !!id)
            : undefined,
        } as any,
      };
    },
    []
  );

  const applyBuyXGetY = useCallback(
    (productInfo: ProductInfo, promotion: ApiPromotion) => {
      const minBuyQuantity = promotion.productDetails.requiredQuantity;
      const baseGiftQuantity = promotion.benefitValue;

      const mainItem = createBuyXGetYItem(
        productInfo,
        promotion,
        minBuyQuantity
      );
      mainItem.id = `${productInfo.id}-promo-${promotion.id}-${Date.now()}`;
      addItem(mainItem);

      const giftIds: string[] = Array.isArray((promotion as any)?.giftDetails)
        ? ((promotion as any).giftDetails || [])
            .map((g: any) => String(g?.productId || ""))
            .filter((id: string) => !!id)
        : [];
      if (giftIds.length > 0) {
        (async () => {
          for (const gid of giftIds) {
            const giftInfo = await fetchGiftInfo(gid);
            if (!giftInfo) continue;
            const giftItem = buildGiftItem(
              giftInfo,
              baseGiftQuantity,
              promotion,
              productInfo.sku
            );
            giftItem.id = `${giftInfo.id}-gift-${promotion.id}-${Date.now()}`;
            addItem(giftItem);
          }
        })();
      }
    },
    [addItem, createBuyXGetYItem, fetchGiftInfo, buildGiftItem]
  );

  const applyPromotion = useCallback(
    (productInfo: ProductInfo, promotion: ApiPromotion) => {
      const promotionType = String((promotion as any).promotionType || "");
      const benefitType = String((promotion as any).benefitType || "");

      if (
        promotionType === PROMOTION_TYPES.PRODUCT_DISCOUNT &&
        (benefitType === BENEFIT_TYPES.DISCOUNT_PERCENT ||
          benefitType === BENEFIT_TYPES.DISCOUNT_AMOUNT)
      ) {
        applyProductDiscount(productInfo, promotion);
      } else if (promotionType === PROMOTION_TYPES.BUY_X_GET_Y) {
        const parentId = String(promotion.productDetails?.productId || "");
        const currentId = String(productInfo.productId || "");
        if (parentId && currentId !== parentId) {
          (async () => {
            const res = await triggerGetProduct(parentId);
            const product: any = res.data?.data;
            if (!product) return;
            const mainInfo = mapToProductInfo(
              product,
              (product as any).unitPriceAT || (product as any).price || 0
            );
            applyBuyXGetY(mainInfo, promotion);
          })();
          return;
        }
        applyBuyXGetY(productInfo, promotion);
      }
    },
    [applyProductDiscount, applyBuyXGetY, triggerGetProduct, mapToProductInfo]
  );

  const recreateGiftItems = useCallback(
    async (parentItem: any, promotion: ApiPromotion) => {
      const giftIds: string[] = Array.isArray((promotion as any)?.giftDetails)
        ? ((promotion as any).giftDetails || [])
            .map((g: any) => String(g?.productId || ""))
            .filter((id: string) => !!id)
        : [];

      if (giftIds.length > 0) {
        for (const gid of giftIds) {
          const giftInfo = await fetchGiftInfo(gid);
          if (!giftInfo) continue;

          const requiredQuantity = promotion.productDetails.requiredQuantity;
          const benefitValue = promotion.benefitValue;
          const cycles = Math.floor(parentItem.quantity / requiredQuantity);
          const newGiftQuantity = cycles * benefitValue;

          if (newGiftQuantity > 0) {
            const giftItem = buildGiftItem(
              giftInfo,
              newGiftQuantity,
              promotion,
              parentItem.productCode
            );
            giftItem.id = `${giftInfo.id}-gift-${promotion.id}-${Date.now()}`;
            addItem(giftItem);
          }
        }
      }
    },
    [fetchGiftInfo, buildGiftItem, addItem]
  );

  return {
    applyPromotion,
    recreateGiftItems,
  };
};
