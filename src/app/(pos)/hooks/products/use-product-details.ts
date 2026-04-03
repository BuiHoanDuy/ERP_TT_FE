"use client";
import { useGetProductByIdQuery } from "@/store/features/product/productApi";
import { useGetActiveProductPricesQuery } from "@/store/features/productPrice/productPriceApi";
import { SearchProduct } from "@/app/(pos)/types";

export function useProductDetails(product: SearchProduct | null) {
  const {
    data: productData,
    isLoading: productLoading,
    error: productError,
  } = useGetProductByIdQuery(product?.id || "", { skip: !product?.id });

  const productEntity = productData?.data;

  const {
    data: priceData,
    isLoading: priceLoading,
    error: priceError,
  } = useGetActiveProductPricesQuery(
    {
      productId: productEntity?.priceId || product?.id || "",
      params: {
        pageNum: 1,
        pageSize: 1,
        Status: "ACT",
      },
    },
    {
      skip: !productEntity && !product?.id,
    }
  );

  const priceEntity = priceData?.data?.[0];

  return {
    productEntity,
    priceEntity,
    isLoading: productLoading || priceLoading,
    error: productError || priceError,
    productInfo: product
      ? {
          id: product.id,
          name: productEntity?.name || product.name,
          sku: productEntity?.productCode || product.productCode,
          productCode: productEntity?.productCode || product.productCode,
          unit: productEntity?.uom || "kg",
          price: priceEntity?.UnitPriceAT || 0,
          thumbnailUrl: productEntity?.thumbnailUrl,
          barcode: productEntity?.barcode,
          productId: product.id,
        }
      : null,
  };
}
