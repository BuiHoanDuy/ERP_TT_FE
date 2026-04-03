"use client";

import { Badge } from "@/components/ui/badge";
import { Column, ColumnDef } from "@tanstack/react-table";
import { CATEGORY_OPTIONS, exportTypeLabels } from "./options";
import { WarehouseExport } from "@/types/warehouseExport";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import dayjs from "dayjs";
import { Code } from "@/types/code";
import { generateExportTypeOptions } from "./options";

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("vi-VN").format(value) + " VNĐ";
};

export const createColumns = (
  pageNum: number,
  pageSize: number,
  exportType: Code[],
  warehouseExportOptions: { label: string; value: string }[]
): ColumnDef<WarehouseExport>[] => {
  const exportTypeOptions =
    exportType.length > 0 ? generateExportTypeOptions(exportType) : [];
  return [
    {
      id: "index",
      header: "STT",
      size: 50,
      cell: ({ row }) => {
        return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      id: "search",
      accessorKey: "voucherCode",
      header: "MÃ PHIẾU",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words">
          {cell.getValue() as string}
        </div>
      ),
      meta: {
        placeholder: "Nhập để tìm kiếm...",
        label: "Mã phiếu",
        variant: "text",
      },
      enableColumnFilter: true,
    },
    {
      id: "createdOn",
      accessorKey: "createdOn",
      header: "NGÀY TẠO",
      cell: ({ cell }) => {
        const CreatedOn = cell.getValue() as string;
        return (
          <div className="whitespace-normal break-words">
            {dayjs(CreatedOn).format("DD/MM/YYYY")}
          </div>
        );
      },
      meta: {
        label: "Ngày tạo",
        variant: "dateRange",
      },
      enableColumnFilter: true,
    },
    {
      id: "exportType",
      accessorKey: "exportType",
      header: "LOẠI XUẤT",
      cell: ({ cell }) => {
        const value = cell.getValue() as string;
        return (
          <div className="whitespace-normal break-words">
            {exportTypeLabels[value] ?? value}
          </div>
        );
      },
      meta: {
        label: "Loại xuất",
        variant: "multiSelect",
        options: exportTypeOptions,
      },
      filterFn: (row, columnId, filterValue) => {
        if (!filterValue) return true;
        return row.getValue(columnId) === filterValue;
      },
      enableColumnFilter: true,
    },
    {
      id: "warehouseExportName",
      accessorKey: "warehouseExportName",
      header: "KHO XUẤT",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words">
          {cell.getValue() as string}
        </div>
      ),
      meta: {
        label: "Kho xuất",
        variant: "multiSelect",
        options: warehouseExportOptions,
      },
      filterFn: (row, columnId, filterValue) => {
        if (!filterValue || filterValue.length === 0) return true;
        return filterValue.includes(row.getValue(columnId));
      },
      enableColumnFilter: true,
    },
    {
      accessorKey: "warehouseImportName",
      header: "KHO NHẬP",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words">
          {cell.getValue() as string}
        </div>
      ),
      meta: {
        label: "Kho nhập",
        variant: "text",
      },
    },
    {
      accessorKey: "createdBy",
      header: "NGƯỜI TẠO",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words">
          {cell.getValue() as string}
        </div>
      ),
      meta: {
        label: "Người tạo",
        variant: "multiSelect",
      },
    },
    {
      accessorKey: "totalAT",
      header: ({ column }: { column: Column<WarehouseExport, unknown> }) => (
        <DataTableColumnHeader column={column} title="TỔNG GIÁ TRỊ CHUYỂN" />
      ),
      cell: ({ cell }) => {
        const totalAt = cell.getValue() as number;
        return <div>{formatCurrency(totalAt)}</div>;
      },
      meta: {
        label: "Tổng giá trị chuyển",
        variant: "text",
      },
    },
    {
      id: "status",
      accessorKey: "status",
      header: "TRẠNG THÁI",
      cell: ({ cell }) => {
        const status = cell.getValue<WarehouseExport["status"]>();
        const option = CATEGORY_OPTIONS.find((opt) => opt.value === status);

        return (
          <Badge
            variant="outline"
            className={`capitalize flex items-center gap-1 px-2 py-1 w-20`}
            style={{
              backgroundColor: option?.color.bg,
              color: option?.color.text,
            }}
          >
            {option ? option.label : "Không xác định"}
          </Badge>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: "Trạng thái",
        variant: "multiSelect",
        options: CATEGORY_OPTIONS,
      },
    },
    {
      id: "actions",
      header: "THAO TÁC",
    },
  ];
};
