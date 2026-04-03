export interface ApiDiscount {
  id: string;
  name: string;
  description: string;
  discountValue: number;
  discountType: string;
  minQuantity: number;
  validFrom: string;
  validTo: string;
}
