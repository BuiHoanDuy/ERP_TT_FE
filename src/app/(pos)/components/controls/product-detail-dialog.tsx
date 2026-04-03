"use client";

import React, { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { SearchProduct } from "@/app/(pos)/types/product-search";
import { usePosCart } from "@/app/(pos)/hooks";
import { ScrollArea } from "@/components/ui/scroll-area";
import ProductInfo from "./product/product-info";
import PromotionOptions from "./product/promotion-options";
import DiscountOptions from "./product/discount-options";
import type { SelectedOption } from "@/app/(pos)/types/product-detail";
import { useProductDetails } from "@/app/(pos)/hooks/products/use-product-details";

export default function ProductDetailDialog({
  open,
  onOpenChange,
  product,
  onApply,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  product: SearchProduct | null;
  onApply: (p: SearchProduct) => void;
}) {
  const { state, dispatch } = usePosCart();
  const { items } = state;
  const { productEntity, priceEntity } = useProductDetails(product);
  const [selected, setSelected] = useState<SelectedOption>(null);
  const canApply = useMemo(() => !!selected && !!product, [selected, product]);

  const addItem = (item: any) => {
    dispatch({ type: "ADD_ITEM", payload: item });
  };

  const updateQuantityBySku = (
    productCode: string,
    quantity: number,
    isGift: boolean = false
  ) => {
    dispatch({
      type: "UPDATE_QUANTITY_BY_PRODUCT_CODE",
      payload: { productCode, quantity, isGift },
    });
  };

  const applyDiscountBySku = (
    productCode: string,
    type: "percent" | "fixed",
    value: number
  ) => {
    dispatch({
      type: "APPLY_DISCOUNT_BY_PRODUCT_CODE",
      payload: { productCode, type, value, minQuantity: 1 },
    });
  };

  const handleApply = () => {
    if (!product || !selected) return;
    const normal = items.find(
      (i) => i.productCode === product.productCode && !i.isGift
    );
    if (!normal) {
      addItem({
        id: product.productCode,
        name: product.name,
        productCode: product.productCode,
        unit: "kg",
        quantity: selected.group === "promo" && selected.value === 50 ? 2 : 1,
        price: 100000,
        discount: 0,
        badgeText:
          selected.group === "promo" && selected.value === 50
            ? "Mua 2 tặng 1"
            : undefined,
      });
    } else {
      if (selected.group === "promo" && selected.value === 50) {
        updateQuantityBySku(product.productCode, 2, false);
      }
    }
    if (selected.group === "promo" && selected.value === 50) {
      const gift = items.find(
        (i) => i.productCode === product.productCode && i.isGift
      );
      if (!gift) {
        addItem({
          id: `${product.productCode}-gift`,
          name: `${product.name} (Hàng tặng không bán)`,
          productCode: product.productCode,
          unit: "kg",
          quantity: 1,
          price: 0,
          discount: 0,
          isGift: true,
        });
      } else {
        updateQuantityBySku(product.productCode, 1, true);
      }
    }
    if (!(selected.group === "promo" && selected.value === 50)) {
      applyDiscountBySku(product.productCode, selected.type, selected.value);
    }
    onOpenChange(false);
    onApply(product);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Chi tiết sản phẩm</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-2">
          {product && productEntity && priceEntity && (
            <ProductInfo
              product={product}
              productEntity={productEntity}
              priceEntity={priceEntity}
              isLoading={false}
              error={null}
            />
          )}
          <p className="mt-3 text-[12px] text-muted-foreground">
            Áp dụng tối đa 1 mã giảm giá HOẶC 1 mã khuyến mãi
          </p>

          <PromotionOptions
            selected={selected}
            onSelect={(opt) => setSelected(opt)}
            promotions={[]}
            isLoading={false}
            currentProductId={product?.id}
          />

          <DiscountOptions
            selected={selected}
            onSelect={(opt) => setSelected(opt)}
            discounts={[]}
            isLoading={false}
          />
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Thoát
          </Button>
          <Button disabled={!canApply} onClick={handleApply}>
            Áp dụng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
