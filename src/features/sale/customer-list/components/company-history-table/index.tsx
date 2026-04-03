"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";

export function CompanyHistoryTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
  onAddText,
}: {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
  onAddText?: string;
}) {
  const pageSize = 10;
  const pageCount = Math.ceil((totalItems ?? 0) / pageSize);
  const { table } = useDataTable({ data, columns, pageCount, debounceMs: 300 });

  return (
    <div className="space-y-4">
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar
          table={table}
          onAdd={onAdd}
          onAddText={onAddText ?? "Thêm mới công ty"}
        />
      </DataTable>
    </div>
  );
}
