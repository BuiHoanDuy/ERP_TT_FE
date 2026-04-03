"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CustomerGroup } from "@/types/customer";
import { CustomerGroupTable } from "./customer-group-table";

export function CustomerGroupListingContent({
  groups,
  totalItems,
  columns,
  onAdd,
}: {
  groups: CustomerGroup[];
  totalItems: number;
  columns: ColumnDef<CustomerGroup, any>[];
  onAdd?: () => void;
}) {
  return (
    <div className="space-y-4">
      <CustomerGroupTable
        data={groups}
        totalItems={totalItems}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
