"use client";

import { ColumnDef } from "@tanstack/react-table";
import { WarehouseExportTable } from "./warehouse-export-table";
import { WarehouseExport } from "@/types/warehouseExport";

interface WarehouseExportListingContentProps {
  warehouseExport: WarehouseExport[];
  totalWarehouse: number;
  columns: ColumnDef<WarehouseExport, any>[];
  onAdd?: () => void;
}

export function WarehouseExportListingContent({
  warehouseExport,
  totalWarehouse,
  columns,
  onAdd,
}: WarehouseExportListingContentProps) {
  return (
    <div className="space-y-4">
      <WarehouseExportTable
        data={warehouseExport}
        totalItems={totalWarehouse}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
