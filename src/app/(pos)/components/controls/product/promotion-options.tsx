import React from "react";
import { Gift, Percent, Package, Tag } from "lucide-react";
import type {
  ApiPromotion,
  SelectedOption,
} from "@/app/(pos)/types/product-detail";
import { PROMOTION_TYPES, BENEFIT_TYPES } from "@/app/(pos)/constants/discount";
interface PromotionOptionsProps {
  selected: SelectedOption;
  onSelect: (option: {
    group: "promo";
    type: "percent";
    value: number;
    promotion: ApiPromotion;
  }) => void;
  promotions: ApiPromotion[];
  isLoading: boolean;
  currentProductId?: string;
  currentPromotionId?: string;
  appliedPromotionIds?: string[];
}

export default function PromotionOptions({
  selected,
  onSelect,
  promotions,
  isLoading,
}: PromotionOptionsProps) {
  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "Chưa có";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const getPromotionValue = (promotion: ApiPromotion) => {
    if (
      promotion.promotionType === PROMOTION_TYPES.PRODUCT_DISCOUNT &&
      promotion.benefitType === BENEFIT_TYPES.DISCOUNT_PERCENT
    ) {
      return promotion.benefitValue;
    }
    if (promotion.promotionType === PROMOTION_TYPES.BUY_X_GET_Y) {
      return parseInt(promotion.id.replace(/\D/g, "")) || 0;
    }
    return promotion.benefitValue;
  };

  const getPromotionIcon = (promotion: ApiPromotion) => {
    if (promotion.promotionType === PROMOTION_TYPES.PRODUCT_DISCOUNT) {
      return <Percent className="h-3 w-3" />;
    }
    if (promotion.promotionType === PROMOTION_TYPES.BUY_X_GET_Y) {
      return <Package className="h-3 w-3" />;
    }
    return <Tag className="h-3 w-3" />;
  };

  const getPromotionColor = (promotion: ApiPromotion) => {
    if (promotion.promotionType === PROMOTION_TYPES.PRODUCT_DISCOUNT) {
      return "text-red-600";
    }
    if (promotion.promotionType === PROMOTION_TYPES.BUY_X_GET_Y) {
      return "text-green-600";
    }
    return "text-blue-600";
  };

  if (isLoading) {
    return (
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2">
          <Gift className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold">Khuyến mãi</span>
        </div>
        <div className="text-sm text-muted-foreground">Đang tải...</div>
      </div>
    );
  }

  if (promotions.length === 0) {
    return (
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2">
          <Gift className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold">Khuyến mãi</span>
        </div>
        <div className="text-sm text-muted-foreground">
          Không có khuyến mãi nào
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex items-center gap-2">
        <Gift className="h-4 w-4 text-blue-600" />
        <span className="text-sm font-semibold">Khuyến mãi</span>
      </div>
      {promotions.map((promotion) => {
        const value = getPromotionValue(promotion);
        const icon = getPromotionIcon(promotion);
        const color = getPromotionColor(promotion);
        const isSelected =
          selected?.group === "promo" && selected.promotion.id === promotion.id;

        return (
          <button
            type="button"
            key={promotion.id}
            onClick={() => {
              if (isSelected) {
                onSelect(null as any);
              } else {
                onSelect({ group: "promo", type: "percent", value, promotion });
              }
            }}
            className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
              isSelected
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`${color}`}>{icon}</div>
              <div className="font-medium text-sm">{promotion.name}</div>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {promotion.conditions}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Hết hạn: {formatDate(promotion.validTo)}
            </div>
          </button>
        );
      })}
    </div>
  );
}
