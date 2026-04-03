"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, useQueryState } from "nuqs";

interface WarehouseImportTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
}

export function WarehouseImportTable<TData, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
}: WarehouseImportTableParams<TData, TValue>) {
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;
  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
  });

  if (!pageSize) {
    return null;
  }
  return (
    <div className="w-auto overflow-x-auto">
      <div className="min-w-[100px]">
        <DataTable table={table} totalRecords={totalItems}>
          <DataTableToolbar
            table={table}
            onAdd={onAdd}
            onAddText="Tạo phiếu nhập"
          />
        </DataTable>
      </div>
    </div>
  );
}
