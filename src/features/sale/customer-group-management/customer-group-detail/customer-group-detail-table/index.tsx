"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";

interface CustomerGroupDetailTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  pageNum: number;
  pageSize: number;
  onPaginationChange: (updater: any) => void;
}

export function CustomerGroupDetailTable<
  TData extends Record<string, any>,
  TValue,
>({
  data,
  totalItems,
  columns,
  pageNum,
  pageSize,
  onPaginationChange,
}: CustomerGroupDetailTableParams<TData, TValue>) {
  const pageCount = Math.ceil(totalItems / pageSize);

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    onPaginationChange,
    initialState: {
      pagination: {
        pageIndex: pageNum - 1,
        pageSize: pageSize,
      },
    },
  });

  return (
    <DataTable table={table} totalRecords={totalItems}>
      <DataTableToolbar table={table} />
    </DataTable>
  );
}
