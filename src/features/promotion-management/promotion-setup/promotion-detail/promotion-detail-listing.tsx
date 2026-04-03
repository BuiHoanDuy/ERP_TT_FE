"use client";

import { ColumnDef } from "@tanstack/react-table";
import { PromotionDetailTable } from "./promotion-detail-table";
import { DisplayPromotionDetail } from "@/types/promotion-detail";

interface PromotionTableListingContentProps {
  promotions: DisplayPromotionDetail[];
  totalCodes: number;
  columns: ColumnDef<DisplayPromotionDetail, unknown>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}

export function PromotionDetailListingContent({
  promotions,
  totalCodes,
  columns,
  onAdd,
}: PromotionTableListingContentProps) {
  return (
    <div className="space-y-4 w-full">
      <PromotionDetailTable
        data={promotions}
        totalItems={totalCodes}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
