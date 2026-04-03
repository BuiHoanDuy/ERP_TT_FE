"use client";

import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Column, ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import { Badge } from "@/components/ui/badge";
import { Text, Calendar } from "lucide-react";
import { CellAction } from "./cell-action";
import { CATEGORY_OPTIONS_ORDER, CATEGORY_OPTIONS_PAYMENT } from "./options";
import { WarehouseImportItem } from "@/types/warehouse-import";

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("vi-VN").format(value) + " VNĐ";
};

export const createColumns = (
  pageNum: number,
  pageSize: number,
  suppliers?: (WarehouseImportItem & { Name: string; Id: string })[],
  employees?: { fullName: string; id: string }[]
): ColumnDef<WarehouseImportItem>[] => [
  {
    header: "STT",
    cell: ({ row }) => <div>{(pageNum - 1) * pageSize + row.index + 1}</div>,
  },
  {
    id: "voucherCode",
    accessorKey: "voucherCode",
    header: ({ column }: { column: Column<any, unknown> }) => (
      <DataTableColumnHeader column={column} title="MÃ PHIẾU" />
    ),
    cell: ({ cell }) => {
      const voucherCode =
        cell.getValue<WarehouseImportItem["voucherCode"]>() || "";
      const shortvoucherCode =
        voucherCode.length > 50
          ? voucherCode.slice(0, 50) + "..."
          : voucherCode;
      return (
        <div
          className="truncate max-w-[200px] whitespace-nowrap overflow-hidden"
          title={voucherCode}
        >
          {shortvoucherCode}
        </div>
      );
    },
    meta: {
      label: "Mã phiếu",
    },
    enableSorting: true,
  },
  {
    id: "search",
    accessorKey: "warehouseName",
    header: "KHO",
    cell: ({ cell }) => (
      <div className="pl-2">
        {cell.getValue<WarehouseImportItem["warehouseName"]>()}
      </div>
    ),
    meta: {
      label: "Kho",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableColumnFilter: true,
  },
  {
    id: "createdOn",
    accessorKey: "createdOn",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="NGÀY TẠO PHIẾU" />
    ),
    enableSorting: true,
    cell: ({ cell }) => {
      const value = cell.getValue() as string;
      return <span>{dayjs(value).format("HH:mm DD/MM/YYYY")}</span>;
    },
    meta: {
      label: "Ngày tạo phiếu",
      placeholder: "Chọn ngày...",
      variant: "date",
      icon: Calendar as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true;
      const rowDate = dayjs(row.getValue(columnId) as string);
      const [start, end] = filterValue;
      return rowDate.isAfter(start) && rowDate.isBefore(end);
    },
  },
  {
    id: "paymentStatus",
    accessorKey: "paymentStatus",
    header: () => <div className="pr-3">TRẠNG THÁI THANH TOÁN</div>,
    enableColumnFilter: true,
    cell: ({ cell }) => {
      const currentStatus = cell.getValue<string>();

      const color =
        currentStatus === "UNPAID"
          ? "bg-red-200 text-red-700"
          : currentStatus === "PARTIALLY_PAID"
            ? "bg-yellow-200 text-yellow-700"
            : currentStatus === "PAID"
              ? "bg-green-200 text-green-700"
              : "bg-gray-200 text-gray-700";

      return (
        <Badge className={`rounded-md px-2 py-1 ${color}`}>
          {CATEGORY_OPTIONS_PAYMENT.find((opt) => opt.value === currentStatus)
            ?.label ??
            currentStatus ??
            "Không xác định"}
        </Badge>
      );
    },
    meta: {
      label: "Trạng thái thanh toán",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options:
        CATEGORY_OPTIONS_PAYMENT?.map((item) => ({
          label: item.label,
          value: item.value,
        })) ?? [],
    },
  },
  {
    id: "status",
    accessorKey: "status",
    header: "TRẠNG THÁI PHIẾU",
    enableColumnFilter: true,
    cell: ({ cell }) => {
      const currentStatus = cell.getValue<string>();
      const color =
        currentStatus === "ACT"
          ? "bg-green-100 text-green-800"
          : currentStatus === "PND"
            ? "bg-yellow-100 text-yellow-800"
            : currentStatus === "INA"
              ? "bg-red-100 text-red-800"
              : "bg-gray-100 text-gray-800";

      return (
        <Badge
          variant="outline"
          className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
        >
          {CATEGORY_OPTIONS_ORDER.find((opt) => opt.value === currentStatus)
            ?.label || "Không xác định"}
        </Badge>
      );
    },
    meta: {
      label: "Trạng thái phiếu",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options:
        CATEGORY_OPTIONS_ORDER?.map((item) => ({
          label: item.label,
          value: item.value,
        })) ?? [],
    },
  },
  {
    id: "ImportType",
    accessorKey: "importType",
    header: ({ column }: { column: Column<any, unknown> }) => (
      <DataTableColumnHeader column={column} title="LOẠI NHẬP" />
    ),
    cell: ({ cell }) => {
      const value = (cell.getValue<string>() || "").trim();
      const short = value.length > 50 ? value.slice(0, 50) + "..." : value;
      return (
        <div
          className="truncate max-w-[220px] whitespace-nowrap overflow-hidden"
          title={value}
        >
          {short || "-"}
        </div>
      );
    },
    meta: {
      label: "Loại nhập",
    },
  },
  {
    id: "supplierId",
    accessorKey: "supplierName",
    header: "NHÀ CUNG CẤP",
    cell: ({ cell }) => {
      const supplier = cell.getValue<string>();
      return (
        <span className="truncate max-w-[200px]">
          {supplier ?? "Không xác định"}
        </span>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Nhà cung cấp",
      placeholder: "Chọn nhà cung cấp...",
      variant: "multiSelect",
      options:
        suppliers?.map((supplier) => ({
          label: supplier.Name,
          value: supplier.Id,
        })) ?? [],
    },
    filterFn: (row, columnId, filterValue) => {
      if (
        !filterValue ||
        !Array.isArray(filterValue) ||
        filterValue.length === 0
      )
        return true;
      const rowSupplierName = row.getValue(columnId) as string;
      // Find supplier ID by name
      const supplier = suppliers?.find((s) => s.Name === rowSupplierName);
      return supplier ? filterValue.includes(supplier.Id) : false;
    },
  },
  {
    id: "employeeId",
    accessorKey: "employeeName",
    header: "NHÂN VIÊN TẠO",
    cell: ({ cell }) => {
      const creator = cell.getValue<string>();
      return (
        <span className="truncate max-w-[200px]">
          {creator ?? "Không xác định"}
        </span>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Nhân viên tạo",
      placeholder: "Chọn nhân viên...",
      variant: "multiSelect",
      options:
        employees?.map((employee) => ({
          label: employee.fullName,
          value: employee.id,
        })) ?? [],
    },
    filterFn: (row, columnId, filterValue) => {
      if (
        !filterValue ||
        !Array.isArray(filterValue) ||
        filterValue.length === 0
      )
        return true;
      const rowEmployeeName = row.getValue(columnId) as string;
      // Find employee ID by name
      const employee = employees?.find((e) => e.fullName === rowEmployeeName);
      return employee ? filterValue.includes(employee.id) : false;
    },
  },
  {
    id: "totalAT",
    accessorKey: "totalAT",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="GIÁ TRỊ ĐƠN (VND)" />
    ),
    enableSorting: true,
    cell: ({ cell }) => {
      const value = cell.getValue() as number;
      return <span>{formatCurrency(value)}</span>;
    },
    meta: {
      label: "Giá trị đơn",
      variant: "number",
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <div className="text-center">
        <CellAction data={row.original} />
      </div>
    ),
  },
];
