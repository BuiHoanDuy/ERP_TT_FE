"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, useQueryState } from "nuqs";

interface PositionTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
  onEdit?: (item: TData) => void;
  onDelete?: (item: TData) => void;
}

export function PositionTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
}: PositionTableParams<TData, TValue>) {
  const [pageNum, setPageNum] = useQueryState(
    "pageNum",
    parseAsInteger.withDefault(1)
  );
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
    initialState: {
      columnVisibility: {
        createdOn: false,
        createdBy: false,
      },
    },
    onPaginationChange: (updater) => {
      const newPagination =
        typeof updater === "function"
          ? updater({ pageIndex: pageNum - 1, pageSize })
          : updater;
      setPageNum(newPagination.pageIndex + 1);
      setPageSize(newPagination.pageSize);
    },
  });

  if (!pageSize) return null;

  return (
    <DataTable
      table={table}
      totalRecords={totalItems}
      className="table-fixed w-full"
    >
      <DataTableToolbar table={table} onAdd={onAdd} onAddText="Thêm mới" />
    </DataTable>
  );
}
