"use client";

import { useMemo } from "react";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { parseAsInteger, useQueryState } from "nuqs";
import { ColumnDef } from "@tanstack/react-table";
import { Device } from "@/types/device";
import { useRouter } from "next/navigation";

interface DeviceTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
}

export function DeviceTable({
  data,
  totalItems,
  columns,
}: DeviceTableParams<Device, any>) {
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const pageCount = Math.ceil(totalItems / pageSize);
  const router = useRouter();

  // Note: Data is already paginated from the API, so we don't need to slice it again
  const pagedData = useMemo(() => data, [data]);

  const { table } = useDataTable({
    data: pagedData,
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
        <DataTableToolbar
          table={table}
          onBack={() => router.back()}
          onBackText="Quay lại danh sách"
        />
      </DataTable>
    </div>
  );
}
