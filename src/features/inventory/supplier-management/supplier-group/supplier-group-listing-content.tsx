"use client";

import { ColumnDef } from "@tanstack/react-table";
import { SupplierGroup } from "@/types/supplier";
import { SupplierGroupTable } from "./supplier-group-table";

interface SupplierGroupListingContentProps {
  suppliers: SupplierGroup[];
  totalSuppliers: number;
  columns: ColumnDef<any, unknown>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}

export function SupplierGroupListingContent({
  suppliers,
  totalSuppliers,
  columns,
  onAdd,
}: SupplierGroupListingContentProps) {
  return (
    <div className="space-y-4">
      <SupplierGroupTable
        data={suppliers}
        totalItems={totalSuppliers}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
