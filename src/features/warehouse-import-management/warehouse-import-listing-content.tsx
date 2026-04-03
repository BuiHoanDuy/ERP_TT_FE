"use client";

import { WarehouseImportTable } from "./warehouse-import-tables";
import { ColumnDef } from "@tanstack/react-table";

export function WarehouseImportListingContent({
  imports,
  totalImports,
  columns,
  onAdd,
}: {
  imports: any[];
  totalImports: number;
  columns: ColumnDef<any, any>[];
  onAdd?: () => void;
}) {
  return (
    <div className="space-y-4">
      <WarehouseImportTable
        data={imports}
        totalItems={totalImports}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
