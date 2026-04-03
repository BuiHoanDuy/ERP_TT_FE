"use client";

import { ColumnDef } from "@tanstack/react-table";
import { PromotionTable } from "./promotion-table";
import { Promotion } from "@/types/promotion";

interface PromotionListingContentProps {
  promotions: Promotion[];
  totalCodes: number;
  columns: ColumnDef<Promotion, unknown>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}

export function PromotionListingContent({
  promotions,
  totalCodes,
  columns,
  onAdd,
}: PromotionListingContentProps) {
  return (
    <div className="space-y-3 w-full">
      <PromotionTable
        data={promotions}
        totalItems={totalCodes}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
