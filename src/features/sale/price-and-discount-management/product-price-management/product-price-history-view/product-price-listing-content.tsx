"use client";

import { ProductPriceTable } from "./product-price-table";
import { ColumnDef } from "@tanstack/react-table";
import { ProductPriceById } from "@/types/productPrice";

export function ProductPriceListingContent({
  productPrices,
  totalProductPrices,
  columns,
  onExport,
  isExporting,
}: {
  productPrices: ProductPriceById[];
  totalProductPrices: number;
  columns: ColumnDef<ProductPriceById, any>[];
  onExport?: () => void;
  isExporting?: boolean;
}) {
  return (
    <div className="space-y-4">
      <ProductPriceTable
        data={productPrices}
        totalItems={totalProductPrices}
        columns={columns}
        onExport={onExport}
        isExporting={isExporting}
      />
    </div>
  );
}
