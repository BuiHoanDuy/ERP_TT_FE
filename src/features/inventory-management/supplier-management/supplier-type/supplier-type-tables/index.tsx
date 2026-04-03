"use client";

import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { useDataTable } from "@/hooks/use-data-table";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { Input } from "@/components/ui/input";
import * as React from "react";

interface SupplierTypeTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
}

export function SupplierTypeTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
}: SupplierTypeTableParams<TData, TValue>) {
  const [pageNum, setPageNum] = useQueryState(
    "pageNum",
    parseAsInteger.withDefault(1)
  );
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const [search, setSearch] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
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
    <DataTable table={table} totalRecords={totalItems}>
      <DataTableToolbar
        table={table}
        onAdd={onAdd}
        onAddText="Thêm loại nhà cung cấp"
        leftChildren={
          <div className="w-56">
            <Input
              placeholder="Tìm theo mã, tên, mô tả"
              value={search ?? ""}
              onChange={(e) => {
                setSearch(e.target.value || "");
                setPageNum(1);
              }}
              className="h-8"
            />
          </div>
        }
      />
    </DataTable>
  );
}
