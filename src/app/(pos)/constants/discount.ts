export const DISCOUNT_TYPES = {
  PERCENTAGE: "PERCENTAGE",
  FIXED_AMOUNT: "FIXED_AMOUNT",
} as const;

export const PROMOTION_TYPES = {
  BUY_X_GET_Y: "BUYXGETY",
  PRODUCT_DISCOUNT: "DISCOUNT",
  DISCOUNT: "discount",
} as const;

export const BENEFIT_TYPES = {
  DISCOUNT_PERCENT: "PERCENT",
  DISCOUNT_AMOUNT: "AMOUNT",
} as const;

export type DiscountType = (typeof DISCOUNT_TYPES)[keyof typeof DISCOUNT_TYPES];
export type PromotionType =
  (typeof PROMOTION_TYPES)[keyof typeof PROMOTION_TYPES];
export type BenefitType = (typeof BENEFIT_TYPES)[keyof typeof BENEFIT_TYPES];
