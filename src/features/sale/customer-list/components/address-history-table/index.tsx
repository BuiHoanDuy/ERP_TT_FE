"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";

export function AddressHistoryTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
}: {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
}) {
  const pageCount = Math.ceil((totalItems ?? 0) / 10);
  const { table } = useDataTable({ data, columns, pageCount, debounceMs: 300 });

  return (
    <DataTable table={table} totalRecords={totalItems}>
      <DataTableToolbar table={table} onAdd={onAdd} />
    </DataTable>
  );
}
