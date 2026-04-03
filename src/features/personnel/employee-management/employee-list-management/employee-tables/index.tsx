"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { useTableExportImport } from "@/hooks/use-table-export-import";
import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, useQueryState } from "nuqs";
import { Employee } from "@/types/employee";

interface RolesTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
  onImport?: () => void;
}

export function RolesTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
  onImport,
}: RolesTableParams<TData, TValue>) {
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

  const { handleExport: handleExportClient } = useTableExportImport<Employee>({
    fileName: "employees",
    sheetName: "Employees",
    title: "Danh sách nhân viên",
    onExportError: (error) => {
      console.error("Export error:", error);
    },
  });

  const handleExport = () => {
    handleExportClient(data as unknown as Employee[]);
  };

  if (!pageSize) {
    return null;
  }

  return (
    <>
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar
          table={table}
          onAdd={onAdd}
          onImport={onImport}
          onExport={handleExport}
          onAddText="Thêm nhân viên"
        />
      </DataTable>
    </>
  );
}
