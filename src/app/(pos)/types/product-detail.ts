import type { ApiPromotion } from "./promotion";
import type { ApiDiscount } from "./discount";

export type SelectedOption =
  | {
      group: "promo";
      type: "percent";
      value: number;
      promotion: ApiPromotion;
    }
  | {
      group: "discount";
      type: "fixed" | "percent";
      value: number;
      discount: ApiDiscount;
    }
  | null;

export type { ApiPromotion, ProductInfo } from "./promotion";
export type { ApiDiscount } from "./discount";
