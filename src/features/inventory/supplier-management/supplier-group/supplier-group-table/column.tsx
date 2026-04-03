"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { Globe } from "lucide-react";
import { SupplierGroup } from "@/types/supplier";
import dayjs from "dayjs";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  onEdit?: (data: SupplierGroup) => void,
  onDelete?: (data: SupplierGroup) => void
): ColumnDef<SupplierGroup>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "Mã nhóm",
    accessorKey: "Code",
    header: "MÃ NHÓM",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
  },
  {
    id: "keyword",
    accessorKey: "Title",
    header: "TÊN NHÓM",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
    enableSorting: true,
    enableColumnFilter: true,
    enableGlobalFilter: true,
    meta: {
      label: "Tên nhóm",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
      icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "Số lượng nhà cung cấp",
    accessorKey: "Quantity",
    header: "SỐ LƯỢNG NHÀ CUNG CẤP",
    cell: ({ cell }) => <div>{cell.getValue() as string}</div>,
  },
  {
    id: "Mô tả chi tiết",
    accessorKey: "Description",
    header: "MÔ TẢ",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
  },
  {
    id: "Ngày tạo",
    accessorKey: "CreateOn",
    header: "NGÀY TẠO",
    cell: ({ cell }) => {
      const date = new Date(cell.getValue() as string);
      return <div>{dayjs(date).format("DD/MM/YYYY")}</div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <CellAction data={row.original} onEdit={onEdit} onDelete={onDelete} />
    ),
  },
];
