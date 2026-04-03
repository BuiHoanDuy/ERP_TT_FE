"use client";

import { DiscountTable } from "./discount-management-table";
import { ColumnDef } from "@tanstack/react-table";
import { DiscountData } from "@/types/discount";

export function DiscountListingContent({
  discounts,
  totalDiscounts,
  columns,
  onAdd,
  onRefresh,
}: {
  discounts: DiscountData[];
  totalDiscounts: number;
  columns: ColumnDef<DiscountData, any>[];
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
  onAdd?: () => void;
  onEdit?: (row: DiscountData) => void;
  onRefresh?: () => void;
}) {
  return (
    <div className="space-y-4">
      <DiscountTable
        data={discounts}
        totalItems={totalDiscounts}
        columns={columns}
        onAdd={onAdd}
        onRefresh={onRefresh}
      />
    </div>
  );
}
