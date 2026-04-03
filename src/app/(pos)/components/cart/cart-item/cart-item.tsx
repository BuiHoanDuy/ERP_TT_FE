"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconMinus, IconPlus, IconTrash } from "@tabler/icons-react";
import { PosCartItem } from "@/app/(pos)/types/cart/pos-cart";
import { formatCurrency } from "@/app/(pos)/utils/formatting/format";
import ProductDetailDialog from "@/app/(pos)/components/controls/product/product-detail-dialog";
import { SearchProduct } from "@/app/(pos)/types";
import { PROMOTION_TYPES } from "@/app/(pos)/constants/discount";
import {
  isFractionalUnit,
  DEFAULT_FRACTIONAL_STEP,
} from "@/app/(pos)/constants/units";

interface CartItemProps {
  item: PosCartItem;
  index: number;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

const isDiscountItem = (item: PosCartItem): boolean => {
  return !!(
    item.minQuantity &&
    item.discountValue &&
    item.discountType &&
    !item.promotionType
  );
};

const isMinQuantityMet = (item: PosCartItem): boolean => {
  return !item.minQuantity || item.quantity >= item.minQuantity;
};

const calculateDiscountTotal = (item: PosCartItem): number => {
  if (!isMinQuantityMet(item)) {
    return (item.originalPrice || item.price) * item.quantity;
  }
  return item.price * item.quantity;
};

const calculatePromotionTotal = (item: PosCartItem): number => {
  switch (item.promotionType) {
    case PROMOTION_TYPES.PRODUCT_DISCOUNT:
      return item.price * item.quantity - item.discount * item.quantity;
    case PROMOTION_TYPES.BUY_X_GET_Y:
      return item.price * item.quantity;
    default:
      return item.price * item.quantity - item.discount;
  }
};

export default function CartItem({
  item,
  index,
  onUpdateQuantity,
  onRemove,
}: CartItemProps) {
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [editingQty, setEditingQty] = useState<string | null>(null);

  const isFractional = isFractionalUnit(item.unit);
  const step = isFractional ? DEFAULT_FRACTIONAL_STEP : 1;

  const productForDialog: SearchProduct = {
    id: item.productId || item.id,
    name: item.name,
    productCode: item.productCode,
    barcode: item.barcode || "",
    uom: item.unit,
    thumbnailUrl: item.thumbnailUrl || undefined,
  };
  const calculateTotal = (): number => {
    if (item.isGift) return 0;

    if (isDiscountItem(item)) {
      return calculateDiscountTotal(item);
    }

    return calculatePromotionTotal(item);
  };

  const renderDiscountPrice = (): React.ReactNode => {
    if (!item.originalPrice) return null;

    return (
      <div className="text-[13px] sm:text-[14px] leading-tight">
        <div className="line-through text-gray-500">
          {formatCurrency(item.originalPrice)}
        </div>
        <div className="font-semibold text-gray-900">
          {formatCurrency(item.price)}
        </div>
      </div>
    );
  };

  const renderNormalPrice = (): React.ReactNode => {
    const displayPrice =
      isDiscountItem(item) && !isMinQuantityMet(item)
        ? item.originalPrice || item.price
        : item.price;

    return (
      <div className="text-[13px] sm:text-[14px] font-semibold text-gray-900 leading-tight">
        {formatCurrency(displayPrice)}
      </div>
    );
  };

  const renderUnitPrice = (): React.ReactNode => {
    if (isDiscountItem(item) && item.originalPrice && isMinQuantityMet(item)) {
      return renderDiscountPrice();
    }

    return renderNormalPrice();
  };

  const renderDiscount = (): string => {
    if (isDiscountItem(item)) {
      return "0 ₫";
    }

    switch (item.promotionType) {
      case PROMOTION_TYPES.BUY_X_GET_Y:
        return "0 ₫";
      case PROMOTION_TYPES.PRODUCT_DISCOUNT:
        return formatCurrency(item.discount * item.quantity);
      default:
        return "0 ₫";
    }
  };

  const handleQuantityChange = (value: string): void => {
    setEditingQty(value);
    const trimmed = value.trim();
    if (trimmed === "") return;
    const sanitized = isFractional ? trimmed.replace(",", ".") : trimmed;
    const parsed = isFractional
      ? parseFloat(sanitized)
      : parseInt(sanitized, 10);
    if (!Number.isNaN(parsed) && parsed >= step) {
      const normalized = isFractional
        ? Math.round(parsed / DEFAULT_FRACTIONAL_STEP) * DEFAULT_FRACTIONAL_STEP
        : Math.round(parsed);
      onUpdateQuantity(item.id, normalized);
    }
  };

  const commitQuantity = (value: string | null): void => {
    const raw = String(value ?? "").trim();
    const sanitized = isFractional ? raw.replace(",", ".") : raw;
    const parsed = isFractional
      ? parseFloat(sanitized)
      : parseInt(sanitized, 10);
    if (Number.isNaN(parsed) || parsed < step) {
      onUpdateQuantity(item.id, isFractional ? step : 1);
    } else {
      const normalized = isFractional
        ? Math.round(parsed / DEFAULT_FRACTIONAL_STEP) * DEFAULT_FRACTIONAL_STEP
        : Math.round(parsed);
      onUpdateQuantity(item.id, normalized);
    }
    setEditingQty(null);
  };

  const handleQuantityBlur = (value: string): void => {
    commitQuantity(value);
  };

  const handleIncrement = (): void => {
    const next = isFractional
      ? Math.round((item.quantity + step) / DEFAULT_FRACTIONAL_STEP) *
        DEFAULT_FRACTIONAL_STEP
      : item.quantity + 1;
    onUpdateQuantity(item.id, next);
  };

  const handleDecrement = (): void => {
    const next = isFractional
      ? Math.max(
          step,
          Math.round((item.quantity - step) / DEFAULT_FRACTIONAL_STEP) *
            DEFAULT_FRACTIONAL_STEP
        )
      : Math.max(1, item.quantity - 1);
    onUpdateQuantity(item.id, next);
  };

  const handleRemove = (): void => {
    onRemove(item.id);
  };

  const handleProductClick = (): void => {
    if (!item.isGift) {
      setDetailDialogOpen(true);
    }
  };

  const handleDialogApply = (): void => {
    setDetailDialogOpen(false);
  };

  const getCurrentPromotionId = (): string | undefined => {
    if (
      item.promotionType &&
      item.promotionType !== "discount" &&
      item.promotionInfo?.id
    ) {
      return item.promotionInfo.id;
    }
    return undefined;
  };

  const getCurrentDiscountId = (): string | undefined => {
    if (isDiscountItem(item) && item.discountId) {
      return item.discountId;
    }
    return undefined;
  };

  const renderProductInfo = (): React.ReactNode => (
    <div
      className={`flex items-center gap-1 sm:gap-2 ${!item.isGift ? "cursor-pointer hover:bg-gray-50 rounded p-1 -m-1" : ""}`}
      onClick={handleProductClick}
    >
      <div className="h-8 w-8 sm:h-10 sm:w-10 overflow-hidden rounded bg-muted flex-shrink-0">
        <img
          src={item.thumbnailUrl || "/logo/app_logo.png"}
          alt={item.name}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium text-[13px] sm:text-[14px] leading-tight">
          {item.name}
          {item.isGift && (
            <span className="ml-1 rounded bg-rose-50 px-1 py-0.5 text-[9px] sm:text-[10px] text-rose-600">
              Quà tặng
            </span>
          )}
        </div>
        <div className="truncate text-[12px] sm:text-[13px] text-muted-foreground leading-tight">
          {item.productCode}
        </div>
        {item.badgeText && (
          <span className="mt-0.5 inline-block rounded bg-blue-50 px-1 py-0.5 text-[9px] sm:text-[10px] text-blue-600">
            {item.badgeText}
          </span>
        )}
      </div>
    </div>
  );

  const renderQuantityControls = (): React.ReactNode => {
    if (item.isGift) {
      return (
        <div className="text-center">
          <div className="text-[12px] sm:text-[13px] font-medium">
            {item.quantity}
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center gap-1">
        <Button
          size="icon"
          variant="outline"
          className="h-5 w-5 sm:h-6 sm:w-6"
          onClick={handleDecrement}
          disabled={item.quantity <= (isFractional ? step : 1)}
        >
          <IconMinus className="h-2 w-2" />
        </Button>
        <Input
          type="number"
          inputMode={isFractional ? "decimal" : "numeric"}
          pattern={isFractional ? "[0-9]*[.,]?[0-9]*" : undefined}
          min={isFractional ? String(step) : "1"}
          step={String(step)}
          value={
            editingQty !== null
              ? editingQty
              : isFractional
                ? Number(item.quantity.toFixed(1)).toString()
                : String(Math.round(item.quantity))
          }
          onChange={(e) => handleQuantityChange(e.target.value)}
          onBlur={(e) => handleQuantityBlur(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
              commitQuantity((e.target as HTMLInputElement).value);
            }
          }}
          onFocus={(e) => {
            setEditingQty(String(item.quantity));
            (e.target as HTMLInputElement).select();
          }}
          className="w-16 h-5 sm:w-20 sm:h-6 text-center text-[12px] sm:text-[13px] font-medium"
        />
        <Button
          size="icon"
          variant="outline"
          className="h-5 w-5 sm:h-6 sm:w-6"
          onClick={handleIncrement}
        >
          <IconPlus className="h-2 w-2" />
        </Button>
      </div>
    );
  };

  const total = calculateTotal();

  return (
    <>
      <tr className="border-t border-gray-100 align-middle hover:bg-gray-50">
        <td className="w-[40px] py-1 px-1 text-center text-[12px]">
          {index + 1}
        </td>
        <td className="py-1 px-1">{renderProductInfo()}</td>
        <td className="w-[60px] py-1 px-1 text-center text-[12px] hidden sm:table-cell">
          {item.unit}
        </td>
        <td className="w-[100px] py-1 px-1">{renderQuantityControls()}</td>
        <td className="w-[120px] py-1 px-1 text-right">{renderUnitPrice()}</td>
        <td className="w-[100px] py-1 px-1 text-center tabular-nums text-[13px] sm:text-[14px] hidden md:table-cell">
          {renderDiscount()}
        </td>
        <td className="w-[120px] py-1 px-1 text-right tabular-nums font-medium text-[13px] sm:text-[14px]">
          {formatCurrency(total)}
        </td>
        <td className="w-[60px] py-1 px-1 text-center">
          {!item.isGift && (
            <Button
              size="icon"
              variant="ghost"
              className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground hover:text-foreground"
              onClick={handleRemove}
            >
              <IconTrash className="h-3 w-3" />
            </Button>
          )}
        </td>
      </tr>

      <ProductDetailDialog
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        product={productForDialog}
        onApply={handleDialogApply}
        currentPromotionId={getCurrentPromotionId()}
        currentDiscountId={getCurrentDiscountId()}
      />
    </>
  );
}
