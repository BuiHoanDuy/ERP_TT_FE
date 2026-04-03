export interface ApiPromotion {
  id: string;
  name: string;
  description: string;
  promotionType: string;
  benefitType: string;
  benefitValue: number;
  saleChannel: string;
  validFrom: string;
  validTo: string;
  conditions: string;
  maxUsage: number;
  maxUsagePerCustomer: number;
  productDetails: {
    productId: string;
    requiredQuantity: number;
    price: number;
    isProduct: boolean;
  };
}

export interface ProductInfo {
  id: string;
  name: string;
  sku: string;
  productCode?: string;
  unit: string;
  price: number;
  thumbnailUrl?: string | null | undefined;
  barcode?: string | null | undefined;
  productId?: string;
}
