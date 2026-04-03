/* eslint-disable @typescript-eslint/ban-types */
"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { Function } from "@/types/function";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { getStatusStyle } from "@/utils";
import { statusCode } from "@/constants/code";
import dayjs from "dayjs";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STATUS_OPTIONS } from "./options";

interface CreateColumnsProps {
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
  moduleOptions: { label: string; value: string }[];
  categoryOptions: { label: string; value: string }[];
  handleShowChildren: (func: Function) => void;
  getSafeLevel: (func: Function) => number;
}

export const createColumns = ({
  pagination,
  moduleOptions,
  categoryOptions,
  handleShowChildren,
  getSafeLevel,
}: CreateColumnsProps): ColumnDef<Function>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return (
        <div>{pagination.pageIndex * pagination.pageSize + row.index + 1}</div>
      );
    },
  },
  {
    id: "name",
    accessorKey: "name",
    header: ({ column }: { column: Column<Function, unknown> }) => (
      <DataTableColumnHeader column={column} title="Tên chức năng" />
    ),
    cell: ({ cell }) => (
      <div className="text-balance line-clamp-3">
        {cell.getValue() as string}
      </div>
    ),
    meta: {
      label: "Tên chức năng",
      variant: "text",
      placeholder: "Tìm kiếm...",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableColumnFilter: true,
  },
  {
    accessorKey: "description",
    header: ({ column }: { column: Column<Function, unknown> }) => (
      <DataTableColumnHeader column={column} title="Mô tả" />
    ),
    cell: ({ cell }) => (
      <div className="text-balance line-clamp-3">
        {(cell.getValue() as string) || "-"}
      </div>
    ),
  },
  {
    id: "module",
    accessorKey: "module",
    header: "Module",
    cell: ({ cell }) => (
      <div className="text-balance line-clamp-3">
        {(cell.getValue() as string) || "-"}
      </div>
    ),
    meta: {
      label: "Module",
      variant: "multiSelect",
      options: moduleOptions,
    },
    enableColumnFilter: true,
  },
  {
    id: "category",
    accessorKey: "category",
    header: "Danh mục",
    cell: ({ cell }) => (
      <div className="text-balance line-clamp-3">
        {(cell.getValue() as string) || "-"}
      </div>
    ),
    enableColumnFilter: true,
    meta: {
      label: "Danh mục",
      variant: "multiSelect",
      options: categoryOptions,
    },
  },
  {
    id: "level",
    accessorKey: "level",
    header: "Cấp độ",
    cell: ({ row }) => `Cấp ${getSafeLevel(row.original)}`,
  },
  {
    id: "createdOn",
    accessorKey: "createdOn",
    header: ({ column }: { column: Column<Function, unknown> }) => (
      <DataTableColumnHeader column={column} title="Ngày tạo" />
    ),
    cell: ({ cell }) => {
      const value = cell.getValue() as string;
      return (
        <div className="text-balance line-clamp-3 ">
          {dayjs(value).format("DD/MM/YYYY")}
        </div>
      );
    },
  },
  {
    id: "status",
    accessorKey: "status",
    header: "Trạng thái",
    cell: ({ cell }) => {
      const value = cell.getValue<Function["status"]>();
      const color = getStatusStyle(value);
      return (
        <Badge
          variant="outline"
          className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
        >
          {statusCode[value as keyof typeof statusCode] || "Không xác định"}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: STATUS_OPTIONS,
    },
  },
  {
    id: "actions",
    header: "Thao tác",
    cell: ({ row }) => {
      const original = row.original;
      const level = getSafeLevel(original);

      return level < 3 ? (
        <Button
          variant="outline"
          size="icon"
          onClick={(e) => {
            e.preventDefault();
            handleShowChildren(original);
          }}
          aria-label="Xem chức năng con"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      ) : null;
    },
  },
];
