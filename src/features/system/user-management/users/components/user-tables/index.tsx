"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { ExportModal } from "@/components/modal/export-modal";
import UserImportModal from "../user-import-modal";
import { useExportUsersMutation } from "@/store/features/user/userApi";
import { UserExportRequest } from "@/types/userExcel";
import { toast } from "sonner";

interface UserTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
}

export function UserTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
}: UserTableParams<TData, TValue>) {
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [statusParam] = useQueryState("status", parseAsString.withDefault(""));
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;
  const [exportUsers, { isLoading: isExporting }] = useExportUsersMutation();

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
  });

  // Don't render the table until pageSize is initialized
  if (!pageSize) {
    return null;
  }

  const handleSubmitExport = async (data: {
    format: UserExportRequest["format"];
  }) => {
    try {
      const columnMapping: Record<string, string> = {
        DisplayName: "displayName",
        Email: "email",
        Phone: "phone",
        status: "status",
        RoleName: "roleName",
        CreatedOn: "createdOn",
      };

      const visibleColumns = table
        .getAllColumns()
        .filter((column) => column.getIsVisible())
        .map((column) => column.id)
        .filter((id) => id !== "actions" && id !== "index")
        .map((id) => columnMapping[id] || id);

      let statusString: string = "";
      if (statusParam) {
        if (Array.isArray(statusParam)) {
          statusString = statusParam.join(",");
        } else {
          statusString = statusParam;
        }
      }

      const exportData: UserExportRequest = {
        format: data.format,
        filters: {
          status: statusString,
        },
        columns: visibleColumns,
      };

      const blob = await exportUsers(exportData).unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `users_export.${data.format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("Có lỗi xảy ra khi xuất dữ liệu");
    }
  };

  return (
    <div className="user-table">
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar
          table={table}
          onAdd={onAdd}
          onAddText="Thêm người dùng"
          ImportModalComponent={UserImportModal}
          ExportModalComponent={ExportModal}
          importModalProps={{}}
          exportModalProps={{
            onSubmit: handleSubmitExport,
            loading: isExporting,
            title: "Xuất dữ liệu người dùng",
          }}
        ></DataTableToolbar>
      </DataTable>
    </div>
  );
}
