"use client";
import React from "react";
import { useGetProductByIdQuery } from "@/store/features/product/productApi";
import { useGetActiveProductPricesQuery } from "@/store/features/productPrice/productPriceApi";
import { SearchProduct } from "@/app/(pos)/types";
import { ProductEntity } from "@/types/product";
import { ProductPriceById } from "@/types/productPrice";

interface ProductInfoProps {
  product: SearchProduct;
  productEntity: ProductEntity;
  priceEntity: ProductPriceById;
  isLoading?: boolean;
  error?: unknown;
}

export default function ProductInfo({
  product,
  productEntity: propProductEntity,
  priceEntity: propPriceEntity,
  isLoading: propIsLoading,
  error: propError,
}: ProductInfoProps) {
  const {
    data: productData,
    isLoading: productLoading,
    error: productError,
  } = useGetProductByIdQuery(product.id, { skip: !!propProductEntity });

  const productEntity = propProductEntity || productData?.data;

  const {
    data: priceData,
    isLoading: priceLoading,
    error: priceError,
  } = useGetActiveProductPricesQuery(
    {
      productId: productEntity?.priceId || product.id,
      params: {
        pageNum: 1,
        pageSize: 1,
        Status: "ACT",
      },
    },
    {
      skip: !!propPriceEntity || !productEntity,
    }
  );

  const priceEntity = propPriceEntity || priceData?.data?.[0];
  const isLoading = propIsLoading ?? (productLoading || priceLoading);
  const error = propError ?? (productError || priceError);

  if (isLoading) {
    return (
      <div className="grid grid-cols-[80px_1fr] gap-3">
        <div className="h-20 w-20 overflow-hidden rounded bg-muted animate-pulse" />
        <div className="space-y-1">
          <div className="h-4 bg-muted animate-pulse rounded" />
          <div className="h-3 bg-muted animate-pulse rounded w-2/3" />
          <div className="h-3 bg-muted animate-pulse rounded w-1/2" />
          <div className="h-3 bg-muted animate-pulse rounded w-1/3" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid grid-cols-[80px_1fr] gap-3">
        <div className="h-20 w-20 overflow-hidden rounded bg-muted">
          <img
            src="/logo/app_logo.png"
            alt="Product"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="space-y-1">
          <div className="font-semibold">{product.name}</div>
          <div className="text-xs text-muted-foreground">
            Mã sản phẩm: {product.productCode}
          </div>
          <div className="text-xs text-muted-foreground">
            Đơn vị: {product.uom}
          </div>
          <div className="text-xs text-muted-foreground">
            Barcode: {product.barcode}
          </div>
          <div className="text-xs text-red-500">Lỗi tải dữ liệu</div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[80px_1fr] gap-3">
      <div className="h-20 w-20 overflow-hidden rounded bg-muted">
        <img
          src={productEntity?.thumbnailUrl || "/logo/app_logo.png"}
          alt={productEntity?.name || product.name}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="space-y-1">
        <div className="font-semibold">
          {productEntity?.name || product.name}
        </div>
        <div className="text-xs text-muted-foreground">
          Mã sản phẩm:{" "}
          {productEntity?.productCode || product.productCode || "N/A"}
        </div>
        <div className="text-xs text-muted-foreground">
          Đơn vị: {productEntity?.uom || product.uom}
        </div>
        <div className="text-xs text-muted-foreground">
          Giá:{" "}
          {priceEntity
            ? `${priceEntity.UnitPriceAT.toLocaleString("vi-VN")} ₫`
            : "Chưa có giá"}
        </div>
      </div>
    </div>
  );
}
