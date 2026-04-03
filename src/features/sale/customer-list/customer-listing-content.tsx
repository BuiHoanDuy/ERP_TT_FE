"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Customer } from "@/types/customer";
import { CustomerTable } from "./customer-table";

export function CustomerListingContent({
  customers,
  totalItems,
  columns,
  onAdd,
}: {
  customers: Customer[];
  totalItems: number;
  columns: ColumnDef<Customer, any>[];
  onAdd?: () => void;
}) {
  return (
    <div className="space-y-4">
      <CustomerTable
        data={customers}
        totalItems={totalItems}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
