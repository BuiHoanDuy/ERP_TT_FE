"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { useSearchParams } from "next/navigation";
import { ExportModal } from "@/components/modal/export-modal";
import DiscountImportModal from "@/features/discount-management/component/discount-import-modal";
import { useExportDiscountDataMutation } from "@/store/features/discount/discountApi";
import { DiscountExportRequest } from "@/types/discountExcel";

interface DiscountTableParams<TData, TValue> {
  data: TData[];
  totalItems: number;
  columns: ColumnDef<TData, TValue>[];
  onAdd?: () => void;
  timeRangeFilter?: React.ReactNode;
  onRefresh?: () => void;
}

export function DiscountTable<TData extends Record<string, any>, TValue>({
  data,
  totalItems,
  columns,
  onAdd,
  timeRangeFilter,
  onRefresh,
}: DiscountTableParams<TData, TValue>) {
  const searchParams = useSearchParams();
  const pageSize = parseInt(searchParams.get("pageSize") || "10");
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;
  const [exportDiscount, { isLoading: isExporting }] =
    useExportDiscountDataMutation();

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    shallow: false,
    debounceMs: 500,
    initialState: {
      columnVisibility: {
        createdBy: false,
        description: false,
      },
    },
  });

  const handleSubmitExport = async (data: {
    format: DiscountExportRequest["format"];
  }) => {
    try {
      const columnMapping: Record<string, string> = {
        name: "name",
        discountType: "discountType",
        productName: "productName",
        status: "status",
        discountValue: "discountValue",
        minQuantity: "minQuantity",
        validFrom: "validFrom",
        validTo: "validTo",
        createdBy: "createdBy",
        description: "description",
      };

      const visibleColumns = table
        .getAllColumns()
        .filter((column) => column.getIsVisible())
        .map((column) => column.id)
        .filter((id) => id !== "actions" && id !== "index")
        .map((id) => columnMapping[id] || id);

      const statusParam = searchParams.get("status");
      const discountTypeParam = searchParams.get("discountType");
      const validFromParam = searchParams.get("validFrom");
      const validToParam = searchParams.get("validTo");

      const processMultipleFilter = (param: string | null) => {
        if (!param) return undefined;
        try {
          const parsed = JSON.parse(param);
          if (Array.isArray(parsed)) {
            return parsed.join(",");
          }
          return param;
        } catch {
          return param;
        }
      };

      const exportData: DiscountExportRequest = {
        format: data.format,
        filters: {
          status: processMultipleFilter(statusParam),
          discountType: processMultipleFilter(discountTypeParam),
          validFrom: validFromParam || undefined,
          validTo: validToParam || undefined,
        },
        columns: visibleColumns,
      };

      const blob = await exportDiscount(exportData).unwrap();

      if (blob) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `discounts_export.${data.format}`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {}
  };

  return (
    <div className="discount-table">
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar
          table={table}
          onAdd={onAdd}
          onAddText="Thêm chiết khấu"
          ImportModalComponent={DiscountImportModal}
          ExportModalComponent={ExportModal}
          importModalProps={{
            onSuccess: onRefresh,
          }}
          exportModalProps={{
            onSubmit: handleSubmitExport,
            loading: isExporting,
            title: "Xuất dữ liệu chiết khấu",
          }}
        >
          {timeRangeFilter}
        </DataTableToolbar>
      </DataTable>
    </div>
  );
}
