"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CustomerRank } from "@/types/customer";
import { CustomerRankTable } from "./customer-rank-table";

interface CustomerRankListingContentProps {
  customers: CustomerRank[];
  totalCustomers: number;
  columns: ColumnDef<any, unknown>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}

export function CustomerRankListingContent({
  customers,
  totalCustomers,
  columns,
  onAdd,
}: CustomerRankListingContentProps) {
  return (
    <div className="space-y-4">
      <CustomerRankTable
        data={customers}
        totalItems={totalCustomers}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
