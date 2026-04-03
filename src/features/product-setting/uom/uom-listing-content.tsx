"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useUomDataTable } from "./hooks/use-uom-data-table";
import { ModuleType } from "@/types/code";
import { createUomColumns } from "./uom-table/columns";

interface Props {
  data: any[];
  statusCode?: ModuleType;
  onEdit?: (data: any) => void;
  onDelete?: (data: any) => void;
  onAdd?: () => void;
}

export function UomListingContent({
  data,
  statusCode,
  onEdit,
  onDelete,
  onAdd,
}: Props) {
  const pageSize = 10;
  const pageCount = Math.ceil((data?.length ?? 0) / pageSize) || 1;

  const columns: ColumnDef<any, unknown>[] = createUomColumns(
    1,
    pageSize,
    statusCode,
    onEdit,
    onDelete
  );

  const { table } = useUomDataTable({
    data: data ?? [],
    columns,
    pageCount,
  });

  return (
    <div className="space-y-4">
      <DataTable table={table} totalRecords={data?.length ?? 0}>
        <DataTableToolbar table={table} onAdd={onAdd} onAddText="Thêm đơn vị" />
      </DataTable>
    </div>
  );
}
