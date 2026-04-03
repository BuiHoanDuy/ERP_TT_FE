"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { Globe } from "lucide-react";
import { CustomerRank } from "@/types/customer";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  onEdit?: (data: CustomerRank) => void,
  onDelete?: (data: CustomerRank) => void
): ColumnDef<CustomerRank>[] => [
  {
    id: "index",
    header: "Stt",
    size: 60,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "Mã hạng",
    accessorKey: "Code",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Mã hạng" />
    ),
    size: 140,
    cell: ({ cell, row }) => {
      const code = (cell.getValue() as string) || "";
      const title = (row.original as CustomerRank).Title || "";
      const rankId = (row.original as CustomerRank).Id;
      const href = `/sale/customer-management/customer-rank-management/${rankId}/?title=${encodeURIComponent(
        title || code
      )}`;
      return (
        <Link
          href={href}
          className="whitespace-normal break-words text-black hover:underline"
        >
          {code}
        </Link>
      );
    },
  },
  {
    id: "keyword",
    accessorKey: "Title",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tên hạng" />
    ),
    size: 220,
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
    enableSorting: true,
    enableColumnFilter: true,
    enableGlobalFilter: true,
    meta: {
      label: "Tên hạng",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
      icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "Mô tả",
    accessorKey: "Description",
    header: ({ column }) => (
      <div className="text-left">
        <DataTableColumnHeader column={column} title="Mô tả" />
      </div>
    ),
    size: 300,
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
  },
  {
    id: "Số khách hàng",
    accessorKey: "Quantity",
    header: ({ column }) => (
      <div className="text-center">
        <DataTableColumnHeader column={column} title="Số khách hàng" />
      </div>
    ),
    size: 140,
    cell: ({ cell }) => {
      const total = (cell.getValue() as string) || "0";
      return (
        <div className="text-center">
          <Badge variant="outline" className="capitalize text-sm font-normal">
            {total}
          </Badge>
        </div>
      );
    },
  },
  {
    id: "Điểm",
    accessorKey: "Value",
    header: ({ column }) => (
      <div className="text-center">
        <DataTableColumnHeader column={column} title="Điểm" />
      </div>
    ),
    size: 100,
    cell: ({ cell }) => {
      const val = cell.getValue() as string | number | undefined;
      const parsed = typeof val === "number" ? val : parseInt(val || "0", 10);
      const display = isNaN(parsed) ? "" : String(parsed);
      return (
        <div className="text-left">
          <Badge variant="outline" className="capitalize text-sm font-normal">
            {display}
          </Badge>
        </div>
      );
    },
  },
  {
    id: "actions",
    size: 80,
    cell: ({ row }) => (
      <div className="flex justify-end pr-2">
        <CellAction data={row.original} onEdit={onEdit} onDelete={onDelete} />
      </div>
    ),
  },
];
