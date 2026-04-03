import { useCallback } from "react";
import { usePosCart } from "../cart/cart-context";
import { useLazyGetProductByIdQuery } from "@/store/features/product/productApi";
import { useLazyGetActiveProductPricesQuery } from "@/store/features/productPrice/productPriceApi";
import { useLazyGetProductPromotionsQuery } from "@/store/features/promotion/promotionApi";
import { useLazyGetProductDiscountsQuery } from "@/store/features/discount/discountApi";
import { SearchProduct } from "@/app/(pos)/types";
import { PosCartItemInput } from "@/app/(pos)/types/cart/pos-cart";

export const useProductSelectLogic = () => {
  const { dispatch } = usePosCart();
  const [triggerGetProduct] = useLazyGetProductByIdQuery();
  const [triggerGetPrices] = useLazyGetActiveProductPricesQuery();
  const [triggerGetPromotions] = useLazyGetProductPromotionsQuery();
  const [triggerGetDiscounts] = useLazyGetProductDiscountsQuery();

  const addItem = useCallback(
    (item: PosCartItemInput) => {
      dispatch({ type: "ADD_ITEM", payload: item });
    },
    [dispatch]
  );

  const createBaseItem = useCallback(
    (productData: any, price: number = 0): PosCartItemInput => ({
      id: productData.id,
      name: productData.name,
      productCode: productData.productCode || productData.id,
      unit: productData.uom || "kg",
      quantity: 1,
      price: price,
      discount: 0,
      thumbnailUrl: productData.thumbnailUrl,
      barcode: productData.barcode,
      productId: productData.id,
    }),
    []
  );

  const handleAddNormalItem = useCallback(
    (productData: any, price: number = 0) => {
      const baseItem = createBaseItem(productData, price);
      addItem(baseItem);
    },
    [createBaseItem, addItem]
  );

  const checkPromotionsAndDiscounts = useCallback(
    async (productId: string) => {
      try {
        const [promotionsRes, discountsRes] = await Promise.all([
          triggerGetPromotions({ productId }),
          triggerGetDiscounts({ productId }),
        ]);

        const promotions = (promotionsRes.data?.data as any[]) || [];
        const discounts = (discountsRes.data?.data as any[]) || [];

        return { promotions, discounts };
      } catch (error) {
        return { promotions: [], discounts: [] };
      }
    },
    [triggerGetPromotions, triggerGetDiscounts]
  );

  const handleProductSelect = useCallback(
    async (
      product: SearchProduct,
      onOpenModal: (product: SearchProduct) => void,
      onCloseSearchModal: () => void
    ) => {
      try {
        const [productRes, priceRes] = await Promise.all([
          triggerGetProduct(product.id),
          triggerGetPrices({
            productId: product.id,
            params: {
              pageNum: 1,
              pageSize: 1,
              Status: "ACT",
            },
          }),
        ]);

        const productData = productRes.data?.data;
        const priceData = priceRes.data?.data?.[0];

        if (!productData) {
          onOpenModal(product);
          onCloseSearchModal();
          return;
        }

        const price = priceData?.UnitPriceAT || 0;

        const { promotions, discounts } = await checkPromotionsAndDiscounts(
          product.id
        );

        if (promotions.length === 0 && discounts.length === 0) {
          handleAddNormalItem(productData, price);
          onCloseSearchModal();
          return;
        }

        onOpenModal(product);
        onCloseSearchModal();
      } catch (error) {
        onOpenModal(product);
        onCloseSearchModal();
      }
    },
    [
      handleAddNormalItem,
      triggerGetProduct,
      triggerGetPrices,
      checkPromotionsAndDiscounts,
    ]
  );

  return {
    handleProductSelect,
  };
};
