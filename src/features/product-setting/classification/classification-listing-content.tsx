"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useClassificationDataTable } from "./hooks/use-classification-data-table";
import { ModuleType } from "@/types/code";
import { createClassificationColumns } from "./classification-table/columns";

interface Props {
  data: any[];
  statusCode?: ModuleType;
  onEdit?: (data: any) => void;
  onDelete?: (data: any) => void;
  onAdd?: () => void;
}

export function ClassificationListingContent({
  data,
  statusCode,
  onEdit,
  onDelete,
  onAdd,
}: Props) {
  const pageSize = 10;
  const pageCount = Math.ceil((data?.length ?? 0) / pageSize) || 1;

  const columns: ColumnDef<any, unknown>[] = createClassificationColumns(
    1,
    pageSize,
    statusCode,
    onEdit,
    onDelete
  );

  const { table } = useClassificationDataTable({
    data: data ?? [],
    columns,
    pageCount,
  });

  return (
    <div className="space-y-4">
      <DataTable table={table} totalRecords={data?.length ?? 0}>
        <DataTableToolbar
          table={table}
          onAdd={onAdd}
          onAddText="Thêm phân loại"
        />
      </DataTable>
    </div>
  );
}
