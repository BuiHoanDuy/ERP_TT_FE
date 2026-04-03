import React from "react";
import { Percent, DollarSign } from "lucide-react";
import type {
  ApiDiscount,
  SelectedOption,
} from "@/app/(pos)/types/product-detail";
import { DISCOUNT_TYPES } from "@/app/(pos)/constants/discount";
import {
  formatCurrency,
  formatDate,
} from "@/app/(pos)/utils/formatting/format";

interface DiscountOptionsProps {
  selected: SelectedOption;
  onSelect: (option: {
    group: "discount";
    type: "fixed" | "percent";
    value: number;
    discount: ApiDiscount;
  }) => void;
  discounts: ApiDiscount[];
  isLoading: boolean;
  currentDiscountId?: string;
  appliedDiscountIds?: string[];
}

export default function DiscountOptions({
  selected,
  onSelect,
  discounts,
  isLoading,
  currentDiscountId,
}: DiscountOptionsProps) {
  const formatDateString = (dateString: string | null | undefined) => {
    if (!dateString) return "Chưa có";
    return formatDate(new Date(dateString));
  };

  const getDiscountIcon = (discount: ApiDiscount) => {
    return discount.discountType === DISCOUNT_TYPES.PERCENTAGE
      ? Percent
      : DollarSign;
  };

  const getDiscountColor = (discount: ApiDiscount) => {
    return discount.discountType === DISCOUNT_TYPES.PERCENTAGE
      ? "text-blue-600"
      : "text-green-600";
  };

  const getDiscountTitle = (discount: ApiDiscount) => {
    if (discount.discountType === DISCOUNT_TYPES.PERCENTAGE) {
      return `≥ ${discount.minQuantity}kg giảm ${discount.discountValue}%`;
    } else {
      return `≥ ${discount.minQuantity}kg giảm ${formatCurrency(
        discount.discountValue
      )}/kg`;
    }
  };

  const getDiscountValue = (discount: ApiDiscount) => {
    return discount.discountValue;
  };

  const getDiscountType = (discount: ApiDiscount): "fixed" | "percent" => {
    return discount.discountType === DISCOUNT_TYPES.PERCENTAGE
      ? "percent"
      : "fixed";
  };

  if (isLoading) {
    return (
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2">
          <Percent className="h-4 w-4 text-green-600" />
          <span className="text-sm font-semibold">Chiết khấu</span>
        </div>
        <div className="text-sm text-muted-foreground">Đang tải...</div>
      </div>
    );
  }

  if (discounts.length === 0) {
    return (
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2">
          <Percent className="h-4 w-4 text-green-600" />
          <span className="text-sm font-semibold">Chiết khấu</span>
        </div>
        <div className="text-sm text-muted-foreground">
          Không có chiết khấu nào
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex items-center gap-2">
        <Percent className="h-4 w-4 text-green-600" />
        <span className="text-sm font-semibold">Chiết khấu</span>
      </div>
      {discounts.map((discount) => {
        const value = getDiscountValue(discount);
        const type = getDiscountType(discount);
        const Icon = getDiscountIcon(discount);
        const color = getDiscountColor(discount);
        const isSelected =
          selected?.group === "discount" &&
          selected.discount?.id === discount.id;

        return (
          <button
            type="button"
            key={discount.id}
            onClick={() => {
              if (isSelected) {
                onSelect(null as any);
              } else {
                onSelect({ group: "discount", type, value, discount });
              }
            }}
            className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
              isSelected
                ? "border-green-500 bg-green-50"
                : currentDiscountId === discount.id
                  ? "border-orange-500 bg-orange-50 font-semibold"
                  : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Icon className={`h-4 w-4 ${color}`} />
              <div className="font-medium text-sm">
                {getDiscountTitle(discount)}
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {discount.description}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Hết hạn: {formatDateString(discount.validTo)}
            </div>
          </button>
        );
      })}
    </div>
  );
}
