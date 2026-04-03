"use client";

import React from "react";
import { CommandItem } from "@/components/ui/command";
import { useGetActiveProductPricesQuery } from "@/store/features/productPrice/productPriceApi";
import { toast } from "sonner";
import { formatCurrency } from "@/app/(pos)/utils/formatting/format";
import { SearchProduct } from "@/app/(pos)/types";

export default function ProductSearchItem({
  product,
  onSelect,
}: {
  product: SearchProduct;
  onSelect: (p: SearchProduct) => void;
}) {
  const { data: priceData, isLoading: priceLoading } =
    useGetActiveProductPricesQuery(
      {
        productId: product.id,
        params: {
          pageNum: 1,
          pageSize: 1,
          Status: "ACT",
        },
      },
      {
        skip: !product.id,
      }
    );

  const priceEntity = priceData?.data?.[0];
  const price = priceEntity?.UnitPriceAT || 0;

  return (
    <CommandItem
      value={`${product.name} ${product.productCode}`}
      onSelect={() => {
        const hasPrice = !!priceEntity && Number(priceEntity.UnitPriceAT) > 0;
        if (!hasPrice) {
          toast.error("Không thể chọn sản phẩm chưa có giá");
          return;
        }
        onSelect(product);
      }}
      className="py-3"
    >
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="h-10 w-10 overflow-hidden rounded bg-muted">
            <img
              src={product.thumbnailUrl || "/logo/app_logo.png"}
              alt={product.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  "/logo/app_logo.png";
              }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate font-medium">{product.name}</span>
            </div>
            <div className="text-xs text-muted-foreground truncate">
              {product.productCode}
            </div>
          </div>
        </div>
        <div className="ml-3 text-right">
          {priceLoading ? (
            <div className="text-sm text-muted-foreground">Đang tải...</div>
          ) : price > 0 ? (
            <div className="text-sm font-medium text-green-600">
              {formatCurrency(price)}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Chưa có giá</div>
          )}
          <div className="text-xs text-muted-foreground mt-1">Còn lại: 50</div>
        </div>
      </div>
    </CommandItem>
  );
}
