"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, useQueryState } from "nuqs";

interface NotificationTemplateTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
}

export function NotificationTemplateTable<
  TData extends Record<string, any>,
  TValue,
>({
  data,
  totalItems,
  columns,
  onAdd,
}: NotificationTemplateTableParams<TData, TValue>) {
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
    enableAdvancedFilter: false,
  });

  if (!pageSize) {
    return null;
  }

  return (
    <DataTable table={table} totalRecords={totalItems}>
      <DataTableToolbar
        table={table}
        onAdd={onAdd}
        onAddText="Thêm mẫu thông báo"
      />
    </DataTable>
  );
}
