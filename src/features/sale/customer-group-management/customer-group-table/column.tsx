"use client";

import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { CustomerGroup } from "@/types/customer";
import { Column, ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import React from "react";
function CodeLink({ code }: { code: string; displayAs: string }) {
  const href = `/sale/customer-management/customer-group-management/${encodeURIComponent(code)}`;
  return (
    <Link
      href={href}
      className="hover:underline"
      title={`Xem chi tiết nhóm ${code}`}
    >
      {code}
    </Link>
  );
}

import { Text } from "lucide-react";
import { CustomerGroupCellAction } from "./cell-action";

export const createCustomerGroupColumns = (
  pageNum: number,
  _pageSize: number,
  onEdit: (row: CustomerGroup) => void,
  onDelete: (row: CustomerGroup) => void
): ColumnDef<CustomerGroup, any>[] => {
  const baseIndex = (pageNum - 1) * _pageSize;
  return [
    {
      id: "index",
      header: () => <div className="text-left">Stt</div>,
      size: 60,
      cell: ({ row }) => {
        return (
          <div className="text-left w-full">{baseIndex + row.index + 1}</div>
        );
      },
    },
    {
      id: "code",
      accessorKey: "code",
      header: ({ column }: { column: Column<CustomerGroup, unknown> }) => (
        <div className="text-left">
          <DataTableColumnHeader column={column} title="Mã nhóm" />
        </div>
      ),
      size: 140,
      cell: ({ cell, row }) => {
        const code = cell.getValue<CustomerGroup["code"]>() as string;
        const displayAs = row.original.displayAs || "";
        return (
          <div className="text-left">
            <CodeLink code={code} displayAs={displayAs} />
          </div>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: "Mã nhóm",
        placeholder: "Nhập để tìm kiếm...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "displayAs",
      accessorKey: "displayAs",
      header: ({ column }: { column: Column<CustomerGroup, unknown> }) => (
        <div className="text-left">
          <DataTableColumnHeader column={column} title="Tên nhóm" />
        </div>
      ),
      size: 220,
      cell: ({ cell }) => {
        const displayAs = cell.getValue<CustomerGroup["displayAs"]>() || "";
        const short =
          displayAs.length > 50 ? displayAs.slice(0, 50) + "..." : displayAs;
        return (
          <div
            className="truncate max-w-[300px] whitespace-nowrap overflow-hidden text-left"
            title={displayAs}
          >
            {short}
          </div>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: "Tên hiển thị",
      },
    },
    {
      id: "description",
      accessorKey: "description",
      header: ({ column }: { column: Column<CustomerGroup, unknown> }) => (
        <div className="text-left">
          <DataTableColumnHeader column={column} title="Mô tả" />
        </div>
      ),
      size: 300,
      cell: ({ cell }) => {
        const description = cell.getValue<CustomerGroup["description"]>() || "";
        const short =
          description.length > 50
            ? description.slice(0, 50) + "..."
            : description;
        return (
          <div
            className="truncate max-w-[300px] whitespace-nowrap overflow-hidden text-left"
            title={description}
          >
            {short}
          </div>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: "Mô tả",
      },
    },
    {
      id: "totalCustomer",
      accessorKey: "totalCustomer",
      header: ({ column }: { column: Column<CustomerGroup, unknown> }) => (
        <div className="text-center">
          <DataTableColumnHeader column={column} title="Số khách hàng" />
        </div>
      ),
      size: 140,
      cell: ({ cell }) => {
        const total = cell.getValue<CustomerGroup["totalCustomer"]>() || 0;
        return (
          <div className="text-center">
            <Badge variant="outline" className="capitalize text-sm font-normal">
              {total}
            </Badge>
          </div>
        );
      },
      enableSorting: true,
      enableColumnFilter: false,
      meta: {
        label: "Số khách hàng",
      },
    },
    {
      id: "actions",
      size: 80,
      cell: ({ row }) => (
        <div className="flex justify-end pr-2">
          <CustomerGroupCellAction
            row={row.original}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ),
    },
  ];
};
