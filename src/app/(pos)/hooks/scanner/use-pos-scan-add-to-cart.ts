import { useCallback } from "react";
import { useLazyGetProductsQuery } from "@/store/features/product/productApi";
import { useLazyGetLatestProductPriceQuery } from "@/store/features/productPrice/productPriceApi";
import { usePosCart } from "@/app/(pos)/hooks";
import { toast } from "sonner";
import { POS_MESSAGES } from "@/app/(pos)/constants/pos-constants";
import { SearchProduct } from "@/app/(pos)/types/product-search";
import { ProductEntity } from "@/types/product";

export function usePosScanAddToCart(params?: {
  onFound?: (product: SearchProduct) => void;
}) {
  const [triggerSearch] = useLazyGetProductsQuery();
  const [triggerGetLatestPrice] = useLazyGetLatestProductPriceQuery();
  const { dispatch } = usePosCart();

  const convertToSearchProduct = useCallback(
    (product: ProductEntity): SearchProduct => ({
      id: product.id,
      name: product.name,
      productCode: product.productCode || product.id,
      barcode: product.barcode || "N/A",
      uom: product.uom || "item",
      thumbnailUrl: product.thumbnailUrl || product.imageUrls?.[0],
    }),
    []
  );

  const findProductByCode = useCallback(
    (products: ProductEntity[], code: string): ProductEntity | undefined => {
      return (
        products.find(
          (p) => p.productCode === code || p.barcode === code || p.sku === code
        ) ?? products[0]
      );
    },
    []
  );

  const addProductToCart = useCallback(
    async (product: ProductEntity) => {
      const priceRes = await triggerGetLatestPrice({
        productId: product.id,
        applyFor: "POS",
      });

      const latest = priceRes.data?.data;
      const unit = product.uom ?? "item";
      const price = latest?.UnitPriceAT ?? latest?.UnitPriceBT ?? 0;

      dispatch({
        type: "ADD_ITEM",
        payload: {
          id: product.productCode ?? product.id,
          name: product.name,
          productCode: product.productCode ?? product.id,
          unit,
          quantity: 1,
          price,
          discount: 0,
        },
      });
    },
    [dispatch, triggerGetLatestPrice]
  );

  const handleScan = useCallback(
    async (code: string) => {
      try {
        const res = await triggerSearch({
          pageNum: 1,
          pageSize: 1,
          search: code,
        });

        const list = res.data?.data ?? [];
        const prod = findProductByCode(list, code);

        if (prod) {
          if (params?.onFound) {
            const searchProduct = convertToSearchProduct(prod);
            params.onFound(searchProduct);
            return;
          }

          await addProductToCart(prod);
        } else {
          toast.error(POS_MESSAGES.ERROR.PRODUCT_NOT_FOUND, {
            description: `Mã: ${code}`,
          });
        }
      } catch (error) {
        toast.error(POS_MESSAGES.ERROR.PRODUCT_SEARCH_FAILED, {
          description: "Vui lòng thử lại",
        });
      }
    },
    [
      triggerSearch,
      findProductByCode,
      addProductToCart,
      convertToSearchProduct,
      params,
    ]
  );

  return { handleScan } as const;
}
