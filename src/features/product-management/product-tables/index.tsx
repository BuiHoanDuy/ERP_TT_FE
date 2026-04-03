"use client";
import { ColumnDef } from "@tanstack/react-table";
import { useQueryState, parseAsInteger } from "nuqs";
import { useMemo } from "react";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import type { ProductEntity } from "@/types/product";

interface ProductTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
}

export function ProductTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
}: ProductTableParams<TData, TValue>) {
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const pageCount = useMemo(
    () => (pageSize ? Math.ceil(totalItems / pageSize) : 0),
    [totalItems, pageSize]
  );

  const { table } = useDataTable<ProductEntity>({
    data: data as unknown as ProductEntity[],
    columns: columns as unknown as ColumnDef<ProductEntity, any>[],
    pageCount,
    shallow: false,
    debounceMs: 500,
  });

  if (!pageSize) return null;

  return (
    <div className="space-y-4">
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar table={table} onAdd={onAdd} onAddText="Thêm mới" />
      </DataTable>
    </div>
  );
}
