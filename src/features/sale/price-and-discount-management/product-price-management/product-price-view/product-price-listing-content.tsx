"use client";

import { ProductPriceTable } from "./product-price-table";
import { ColumnDef } from "@tanstack/react-table";
import { productPrice } from "@/types/productPrice";

export function ProductPriceListingContent({
  productPrices,
  totalProductPrices,
  columns,
  onExport,
  isExporting,
}: {
  productPrices: productPrice[];
  totalProductPrices: number;
  columns: ColumnDef<productPrice, any>[];
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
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
