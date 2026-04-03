"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, useQueryState } from "nuqs";

interface UserDeviceTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
}

export function LoginHistoryTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
}: UserDeviceTableParams<TData, TValue>) {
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
    <div className="space-y-4">
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar table={table} />
      </DataTable>
    </div>
  );
}
