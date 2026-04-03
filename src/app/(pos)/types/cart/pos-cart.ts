export interface PosCartItem {
  id: string;
  name: string;
  productCode: string;
  price: number;
  quantity: number;
  unit: string;
  discount: number;
  isGift?: boolean;
  badgeText?: string;
  promotionType?: "BUYXGETY" | "DISCOUNT" | "discount";
  originalPrice?: number;
  discountValue?: number;
  discountType?: "percent" | "fixed";
  minQuantity?: number;
  thumbnailUrl?: string | null;
  barcode?: string | null;
  productId?: string;
  discountId?: string;
  promotionInfo?: {
    id: string;
    promotionType: string;
    benefitValue: number;
    requiredQuantity: number;
    parentSku?: string;
  };
}

export interface PosCartItemInput {
  id?: string;
  name: string;
  productCode: string;
  price: number;
  quantity: number;
  unit: string;
  discount?: number;
  isGift?: boolean;
  badgeText?: string;
  promotionType?: "BUYXGETY" | "DISCOUNT" | "discount";
  originalPrice?: number;
  discountValue?: number;
  discountType?: "percent" | "fixed";
  minQuantity?: number;
  thumbnailUrl?: string | null;
  barcode?: string | null;
  productId?: string;
  discountId?: string;
  promotionInfo?: {
    id: string;
    promotionType: string;
    benefitValue: number;
    requiredQuantity: number;
    parentSku?: string;
  };
}
