"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";

export function PointsHistoryTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
}: {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
}) {
  const pageCount = Math.ceil((totalItems ?? 0) / 10);
  const { table } = useDataTable({ data, columns, pageCount, debounceMs: 300 });

  return (
    <div className="space-y-4">
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar table={table} />
      </DataTable>
    </div>
  );
}
