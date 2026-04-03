"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SearchProduct } from "@/app/(pos)/types";
import { useProductDetailLogic } from "@/app/(pos)/hooks";
import type {
  SelectedOption,
  ApiPromotion,
  ApiDiscount,
} from "@/app/(pos)/types/product-detail";
import { ScrollArea } from "@/components/ui/scroll-area";
import ProductInfo from "./product-info";
import PromotionOptions from "./promotion-options";
import DiscountOptions from "./discount-options";
import { useProductDetails } from "@/app/(pos)/hooks/products/use-product-details";
import { useGetProductPromotionsQuery } from "@/store/features/promotion/promotionApi";
import { useGetProductDiscountsQuery } from "@/store/features/discount/discountApi";
import { useRegisterShortcut } from "@/app/(pos)/hooks/use-pos-shortcuts";
import { usePosCart } from "@/app/(pos)/hooks/cart/cart-context";
import {
  DISCOUNT_TYPES,
  PROMOTION_TYPES,
  BENEFIT_TYPES,
} from "@/app/(pos)/constants/discount";
import { ProductEntity } from "@/types/product";
import { ProductPriceById } from "@/types/productPrice";

export default function ProductDetailDialog({
  open,
  onOpenChange,
  product,
  onApply,
  currentPromotionId,
  currentDiscountId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  product: SearchProduct | null;
  onApply: (p: SearchProduct) => void;
  currentPromotionId?: string;
  currentDiscountId?: string;
}) {
  const { productInfo, productEntity, priceEntity, isLoading, error } =
    useProductDetails(product);
  const { handleApply } = useProductDetailLogic();
  const [selected, setSelected] = useState<SelectedOption>(null);
  const canApply = useMemo(() => !!product, [product]);

  const { data: promotionsData, isLoading: isLoadingPromotions } =
    useGetProductPromotionsQuery(
      { productId: productInfo?.productId || "" },
      { skip: !productInfo?.productId }
    );

  const { data: discountsData, isLoading: isLoadingDiscounts } =
    useGetProductDiscountsQuery(
      { productId: productInfo?.productId || "" },
      { skip: !productInfo?.productId }
    );

  const promotions: ApiPromotion[] =
    (promotionsData?.data as ApiPromotion[]) || [];
  const discounts: ApiDiscount[] = (discountsData?.data as ApiDiscount[]) || [];

  // Check which promotions/discounts are already applied in cart
  const { state, dispatch } = usePosCart();
  const { items } = state;

  const getAppliedPromotionIds = () => {
    const promotionIds: string[] = [];
    items.forEach((item) => {
      if (item.promotionInfo?.id) {
        promotionIds.push(item.promotionInfo.id);
      }
    });
    return promotionIds;
  };

  const getAppliedDiscountIds = () => {
    return items
      .filter((item) => (item as any).discountId)
      .map((item) => (item as any).discountId);
  };

  const appliedPromotionIds = getAppliedPromotionIds();
  const appliedDiscountIds = getAppliedDiscountIds();

  useEffect(() => {
    if (!open) {
      setSelected(null);
    } else {
      if (currentPromotionId && promotions.length > 0) {
        const currentPromotion = promotions.find(
          (p) => p.id === currentPromotionId
        );
        if (currentPromotion) {
          const value =
            currentPromotion.promotionType ===
              PROMOTION_TYPES.PRODUCT_DISCOUNT &&
            currentPromotion.benefitType === BENEFIT_TYPES.DISCOUNT_PERCENT
              ? currentPromotion.benefitValue
              : 0;
          const preselect = {
            group: "promo",
            type: "percent",
            value,
            promotion: currentPromotion,
          } as SelectedOption;
          setSelected(preselect);
        }
      } else if (currentDiscountId && discounts.length > 0) {
        const currentDiscount = discounts.find(
          (d) => d.id === currentDiscountId
        );
        if (currentDiscount) {
          const value =
            currentDiscount.discountType === DISCOUNT_TYPES.PERCENTAGE
              ? currentDiscount.discountValue
              : currentDiscount.discountValue;
          const preselect = {
            group: "discount",
            type:
              currentDiscount.discountType === DISCOUNT_TYPES.PERCENTAGE
                ? "percent"
                : "fixed",
            value,
            discount: currentDiscount,
          } as SelectedOption;
          setSelected(preselect);
        }
      }
    }
  }, [open, currentPromotionId, currentDiscountId, promotions, discounts]);

  const removeAppliedById = (
    sku: string,
    kind: "promo" | "discount",
    id: string,
    pInfo?: any
  ) => {
    if (!dispatch) return;
    const applied = items.filter(
      (i) =>
        i.productCode === sku &&
        !i.isGift &&
        (kind === "promo"
          ? (i as any).promotionInfo?.id === id
          : (i as any).discountId === id)
    );
    applied.forEach((it) => {
      dispatch({ type: "REMOVE_ITEM", payload: it.id });
    });

    if (kind === "promo") {
      const gifts = items.filter(
        (i) =>
          i.isGift &&
          (i as any).promotionInfo?.id === id &&
          (i as any).promotionInfo?.parentSku === sku
      );
      gifts.forEach((g) => dispatch({ type: "REMOVE_ITEM", payload: g.id }));
    }

    const normal = items.find(
      (i) =>
        i.productCode === sku &&
        !i.isGift &&
        !(i as any).promotionInfo &&
        !(i as any).discountId
    );
    // Nếu chưa có dòng thường, tạo mới với quantity = 1
    if (!normal && pInfo) {
      dispatch({
        type: "ADD_ITEM",
        payload: {
          id: pInfo.id,
          name: pInfo.name,
          productCode: pInfo.sku,
          unit: pInfo.unit,
          quantity: 1,
          price: pInfo.price,
          discount: 0,
          thumbnailUrl: pInfo.thumbnailUrl,
          barcode: pInfo.barcode,
          productId: pInfo.productId,
        } as any,
      });
      return;
    }

    if (normal) {
      // Tăng lên đúng 1 đơn vị
      const newQty = (normal.quantity || 0) + 1;
      dispatch({
        type: "UPDATE_QUANTITY_BY_PRODUCT_CODE",
        payload: { productCode: sku, quantity: newQty, isGift: false },
      });
    }
  };

  const onApplyClick = () => {
    if (!product || !productInfo) return;

    if (!selected && (currentPromotionId || currentDiscountId)) {
      if (currentPromotionId) {
        removeAppliedById(
          productInfo.sku,
          "promo",
          currentPromotionId,
          productInfo
        );
      } else if (currentDiscountId) {
        removeAppliedById(
          productInfo.sku,
          "discount",
          currentDiscountId,
          productInfo
        );
      }
      onOpenChange(false);
      onApply(product);
      return;
    }

    handleApply(product, productInfo as any, selected, onOpenChange, onApply);
  };

  useRegisterShortcut(
    "Enter",
    () => {
      if (open && canApply) {
        onApplyClick();
      }
    },
    [open, canApply, onApplyClick]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Chi tiết sản phẩm</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-2">
          {product && (
            <ProductInfo
              product={product}
              productEntity={productEntity as ProductEntity}
              priceEntity={priceEntity as ProductPriceById}
              isLoading={isLoading}
              error={error}
            />
          )}
          <p className="mt-3 text-[12px] text-muted-foreground">
            Có thể áp dụng nhiều khuyến mãi và chiết khấu khác nhau
          </p>

          <PromotionOptions
            selected={selected}
            onSelect={(opt) => {
              setSelected(opt);
            }}
            promotions={promotions}
            isLoading={isLoadingPromotions}
            currentProductId={productInfo?.productId}
            currentPromotionId={currentPromotionId}
            appliedPromotionIds={appliedPromotionIds}
          />

          <DiscountOptions
            selected={selected}
            onSelect={(opt) => {
              setSelected(opt);
            }}
            discounts={discounts}
            isLoading={isLoadingDiscounts}
            currentDiscountId={currentDiscountId}
            appliedDiscountIds={appliedDiscountIds}
          />
        </ScrollArea>
        <DialogFooter>
          <Button
            size="lg"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Thoát
          </Button>
          <Button size="lg" disabled={!canApply} onClick={onApplyClick}>
            Áp dụng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
