"use client";

import { ColumnDef } from "@tanstack/react-table";
import { PositionTable } from "./position-table";
import { GetPositions } from "@/types/position";

interface PositionListingContentProps {
  positions: GetPositions[];
  totalCodes: number;
  columns: ColumnDef<any, unknown>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}

export function PositionListingContent({
  positions,
  totalCodes,
  columns,
  onAdd,
}: PositionListingContentProps) {
  return (
    <div className="space-y-4 w-full">
      <PositionTable
        data={positions}
        totalItems={totalCodes}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
