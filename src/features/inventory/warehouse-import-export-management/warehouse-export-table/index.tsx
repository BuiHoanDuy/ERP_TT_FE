"use client";

import { ExportModal } from "@/components/modal/export-modal";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import UserImportModal from "@/features/system/user-management/users/components/user-import-modal";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, useQueryState } from "nuqs";

interface WarehouseExportTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
  onEdit?: (item: TData) => void;
  onDelete?: (item: TData) => void;
}

export function WarehouseExportTable<
  TData extends Record<string, any>,
  TValue,
>({
  data,
  totalItems,
  columns,
  onAdd,
}: WarehouseExportTableParams<TData, TValue>) {
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
  });

  if (!pageSize) return null;

  return (
    <div>
      <div className="flex border-b mb-[20px]">
        <button className="px-4 py-2 -mb-px border-b-2 border-black font-medium">
          Danh sách phiếu xuất kho
        </button>
        <button className="px-4 py-2 text-gray-500 hover:text-black">
          Danh sách phiếu kiểm
        </button>
        <button className="px-4 py-2 text-gray-500 hover:text-black">
          Quản lý file đính kèm
        </button>
      </div>
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar
          table={table}
          onAdd={onAdd}
          onAddText="Thêm phiếu xuất"
          ImportModalComponent={UserImportModal}
          ExportModalComponent={ExportModal}
        />
      </DataTable>
    </div>
  );
}
