"use client";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { DiscountData } from "@/types/discount";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text } from "lucide-react";
import dayjs from "dayjs";
import { CellAction } from "./cell-action";
import {
  useGetDiscountTypeQuery,
  useGetDiscountStatusQuery,
} from "@/store/features/code/codeApi";
import { getStatusStyle } from "@/utils/common";

const getDateColor = (date: string | Date | undefined): string => {
  if (!date) return "text-gray-700";

  const targetDate = dayjs(date);
  const today = dayjs();
  const daysDiff = targetDate.diff(today, "day");

  if (daysDiff < 0) {
    return "text-red-600 font-medium";
  } else if (daysDiff <= 3) {
    return "text-yellow-600 font-medium";
  }

  return "text-gray-700";
};

export const createColumns = (
  pageNum: number,
  pageSize: number,
  discountTypeOptions: { value: string; label: string }[] = [],
  discountStatusOptions: { value: string; label: string }[] = [],
  onEdit?: (row: DiscountData) => void,
  onDelete?: (row: DiscountData) => void,
  onDeletePending?: (row: DiscountData) => void,
  onApply?: (row: DiscountData) => void,
  onPause?: (row: DiscountData) => void,
  onActivate?: (row: DiscountData) => void
): ColumnDef<DiscountData>[] => [
  {
    id: "index",
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader column={column} title="STT" />
    ),
    size: 50,
    cell: ({ row }) => {
      return (
        <div className="text-center font-medium">
          {(pageNum - 1) * pageSize + row.index + 1}
        </div>
      );
    },
    meta: {
      label: "STT",
    },
  },
  {
    id: "name",
    accessorKey: "name",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader column={column} title="TÊN CHIẾT KHẤU" />
    ),
    size: 120,
    cell: ({ cell }) => {
      const name = cell.getValue<DiscountData["name"]>() || "";
      return (
        <div className="whitespace-normal break-words font-medium" title={name}>
          {name}
        </div>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Tên chiết khấu",
      placeholder: "Tìm kiếm theo tên chiết khấu...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "discountType",
    accessorKey: "discountType.code",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader column={column} title="LOẠI CHIẾT KHẤU" />
    ),
    size: 180,
    cell: ({ row }) => {
      const code = row.original.discountType?.code;
      const label =
        discountTypeOptions.find((opt) => opt.value === code)?.label ||
        "Chưa có loại chiết khấu";

      return (
        <div
          className="whitespace-normal break-words font-medium"
          title={label}
        >
          {label}
        </div>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Loại chiết khấu",
      variant: "multiSelect",
      options: discountTypeOptions,
    },
  },
  {
    id: "productId",
    accessorKey: "productName",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader column={column} title="SẢN PHẨM" />
    ),
    size: 150,
    cell: ({ cell }) => {
      const productName =
        cell.getValue<DiscountData["productName"]>() || "Không có sản phẩm";
      return (
        <div className="whitespace-normal break-words" title={productName}>
          {productName}
        </div>
      );
    },
    meta: {
      label: "Sản phẩm",
    },
  },
  {
    id: "status",
    accessorKey: "status.code",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader column={column} title="TRẠNG THÁI" />
    ),
    size: 150,
    cell: ({ row }) => {
      const statusCode = row.original.status?.code;
      const statusLabel =
        discountStatusOptions.find((opt) => opt.value === statusCode)?.label ||
        "Chưa có trạng thái";

      return (
        <Badge
          variant="outline"
          className={`whitespace-normal break-words ${getStatusStyle(statusCode || "")}`}
        >
          {statusLabel}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: discountStatusOptions,
    },
  },
  {
    id: "discountValue",
    accessorKey: "discountValue",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader column={column} title="GIÁ TRỊ" />
    ),
    size: 100,
    cell: ({ cell }) => {
      const discountValue = cell.getValue<DiscountData["discountValue"]>();
      return (
        <div className="whitespace-normal break-words text-gray-700">
          {discountValue?.toLocaleString("vi-VN") || "0"}
        </div>
      );
    },
    meta: {
      label: "Giá trị",
      variant: "number",
    },
  },
  {
    id: "minQuantity",
    accessorKey: "minQuantity",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader
        column={column}
        title="SỐ LƯỢNG"
        className="w-full justify-center text-center"
      />
    ),
    size: 80,
    cell: ({ cell }) => {
      const minQuantity = cell.getValue<DiscountData["minQuantity"]>();
      return (
        <div className="text-center text-gray-700 w-full">
          {minQuantity?.toLocaleString("vi-VN") || "1"}
        </div>
      );
    },
    meta: {
      label: "Số lượng",
      variant: "number",
    },
  },
  {
    id: "usageCount",
    accessorKey: "usageCount",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader
        column={column}
        title="ĐÃ SỬ DỤNG"
        className="w-full justify-center text-center"
      />
    ),
    size: 80,
    cell: ({ cell }) => {
      const usageCount = cell.getValue<DiscountData["usageCount"]>();
      return (
        <div className="text-center text-gray-700 w-full">
          {usageCount?.toLocaleString("vi-VN") || "0"}
        </div>
      );
    },
    meta: {
      label: "Đã sử dụng",
      variant: "number",
    },
  },
  {
    id: "validFrom",
    accessorKey: "validFrom",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader
        column={column}
        title="NGÀY BẮT ĐẦU"
        className="w-full justify-center text-center"
      />
    ),
    size: 100,
    cell: ({ cell, row }) => {
      const validFrom = cell.getValue<DiscountData["validFrom"]>();
      const validTo = row.original.validTo;
      const textColor = getDateColor(validTo);

      return (
        <div className={`text-center w-full ${textColor}`}>
          {validFrom ? dayjs(validFrom).format("DD/MM/YYYY") : "Chưa có"}
        </div>
      );
    },
    meta: {
      label: "Ngày bắt đầu",
      variant: "date",
    },
  },
  {
    id: "validTo",
    accessorKey: "validTo",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader
        column={column}
        title="NGÀY KẾT THÚC"
        className="w-full justify-center text-center"
      />
    ),
    size: 100,
    cell: ({ cell }) => {
      const validTo = cell.getValue<DiscountData["validTo"]>();
      const textColor = getDateColor(validTo);
      return (
        <div className={`text-center w-full ${textColor}`}>
          {validTo ? dayjs(validTo).format("DD/MM/YYYY") : "Chưa có"}
        </div>
      );
    },
    meta: {
      label: "Ngày kết thúc",
      variant: "date",
    },
  },
  {
    id: "createdBy",
    accessorKey: "createdBy",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGƯỜI TẠO" />
    ),
    size: 100,
    cell: ({ cell }) => {
      const createdBy = cell.getValue<DiscountData["createdBy"]>();
      return (
        <div className="text-center text-gray-700">
          {createdBy || "Chưa có"}
        </div>
      );
    },
    meta: {
      label: "Người tạo",
    },
  },
  {
    id: "description",
    accessorKey: "description",
    enableSorting: true,
    enableHiding: true,
    header: ({ column }: { column: Column<DiscountData, unknown> }) => (
      <DataTableColumnHeader column={column} title="CHÚ THÍCH" />
    ),
    size: 100,
    cell: ({ cell }) => {
      const description = cell.getValue<DiscountData["description"]>();
      return (
        <div
          className="whitespace-normal break-words text-gray-700"
          title={description || ""}
        >
          {description || "Chưa có"}
        </div>
      );
    },
    meta: {
      label: "Chú thích",
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <CellAction
        data={row.original}
        onEdit={onEdit}
        onDelete={onDelete}
        onApply={onApply}
        onPause={onPause}
        onActivate={onActivate}
      />
    ),
    size: 80,
    enableHiding: false,
  },
];

export const useColumns = (pageNum: number = 1, pageSize: number = 10) => {
  const { data: discountTypeData } = useGetDiscountTypeQuery();
  const { data: discountStatusData } = useGetDiscountStatusQuery();

  const discountTypeOptions =
    discountTypeData?.data?.map((item) => ({
      value: item.Code,
      label: item.DisplayAs || "",
    })) || [];

  const discountStatusOptions =
    discountStatusData?.data?.map((item) => ({
      value: item.Code,
      label: item.DisplayAs || "",
    })) || [];

  return createColumns(
    pageNum,
    pageSize,
    discountTypeOptions,
    discountStatusOptions
  );
};

export const columns = createColumns(1, 10, [], []);
