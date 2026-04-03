export const PRODUCT_TYPES = [
  { value: "goods", label: "Goods" },
  { value: "materials", label: "Materials" },
  { value: "finished_products", label: "Finished Products" },
  { value: "services", label: "Services" },
  { value: "tools_equipment", label: "Tools & Equipment" },
  { value: "others", label: "Others" },
] as const;

export const UNIT_OF_MEASURES = [
  { value: "piece", label: "Piece" },
  { value: "item", label: "Item" },
  { value: "unit", label: "Unit" },
  { value: "pair", label: "Pair" },
  { value: "set", label: "Set" },
  { value: "couple", label: "Couple" },
] as const;

export const INVENTORY_PRICING_METHODS = [
  { value: "weighted_average", label: "Weighted Average" },
  { value: "fifo", label: "First In First Out" },
  { value: "moving_average", label: "Moving Average" },
  { value: "specific_identification", label: "Specific Identification" },
] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number]["value"];
export type UnitOfMeasure = (typeof UNIT_OF_MEASURES)[number]["value"];
export type InventoryPricingMethod =
  (typeof INVENTORY_PRICING_METHODS)[number]["value"];
