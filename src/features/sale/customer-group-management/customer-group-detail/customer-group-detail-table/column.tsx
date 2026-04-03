"use client";

import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { CustomerGroupDetailItem } from "@/types/customer";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text } from "lucide-react";

export const createCustomerGroupDetailColumns = (
  pageNum: number,
  pageSize: number
): ColumnDef<CustomerGroupDetailItem, any>[] => {
  const baseIndex = (pageNum - 1) * pageSize;
  return [
    {
      id: "index",
      header: "STT",
      size: 50,
      cell: ({ row }) => {
        return <div>{baseIndex + row.index + 1}</div>;
      },
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({
        column,
      }: {
        column: Column<CustomerGroupDetailItem, unknown>;
      }) => (
        <div className="text-left">
          <DataTableColumnHeader column={column} title="HỌ TÊN" />
        </div>
      ),
      cell: ({ cell }) => {
        const name = cell.getValue<string>();
        return <div className="text-left">{name || ""}</div>;
      },
      enableColumnFilter: true,
      meta: {
        label: "Họ tên",
        placeholder: "Tìm kiếm họ tên...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "phone",
      accessorKey: "phone",
      header: ({
        column,
      }: {
        column: Column<CustomerGroupDetailItem, unknown>;
      }) => (
        <div className="text-left">
          <DataTableColumnHeader column={column} title="SỐ ĐIỆN THOẠI" />
        </div>
      ),
      cell: ({ cell }) => {
        const phone = cell.getValue<string>();
        return <div className="text-left">{phone || ""}</div>;
      },
      enableColumnFilter: true,
      meta: {
        label: "Số điện thoại",
      },
    },
    {
      id: "email",
      accessorKey: "email",
      header: ({
        column,
      }: {
        column: Column<CustomerGroupDetailItem, unknown>;
      }) => (
        <div className="text-left">
          <DataTableColumnHeader column={column} title="EMAIL" />
        </div>
      ),
      cell: ({ cell }) => {
        const email = cell.getValue<string>();
        return <div className="text-left">{email || ""}</div>;
      },
      enableColumnFilter: true,
      meta: {
        label: "Email",
      },
    },
  ];
};
