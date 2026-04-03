"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, useQueryState } from "nuqs";

interface EmployeePositionTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
}

export function EmployeePositionTable<
  TData extends Record<string, any>,
  TValue,
>({
  data,
  totalItems,
  columns,
  onAdd,
}: EmployeePositionTableParams<TData, TValue>) {
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
  });

  // Don't render the table until pageSize is initialized
  if (!pageSize) {
    return null; // or a loading spinner
  }

  return (
    <>
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar table={table} onAdd={onAdd} onAddText="Thêm mới" />
      </DataTable>
    </>
  );
}
