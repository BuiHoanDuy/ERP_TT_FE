"use client";

import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Customer } from "@/types/customer";
import { Code } from "@/types/code";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text } from "lucide-react";
import {
  generateOptionsFromCodes,
  getCustomerGroupColor,
  getCustomerRankColor,
  getStatusStyle,
} from "@/utils";
import { statusCode } from "@/constants/code";
import { CellAction } from "./cell-action";

export const createCustomerColumns = (
  pageNum: number,
  pageSize: number,
  onEdit: (customer: Customer) => void,
  onDelete: (customer: Customer) => void,
  onViewChildren: (customer: Customer) => void,
  customerGroup: Code[],
  customerRank?: Code[]
): ColumnDef<Customer>[] => {
  const customerGroupOptions =
    customerGroup.length > 0 ? generateOptionsFromCodes(customerGroup) : [];
  const customerRankOptions =
    customerRank && customerRank.length > 0
      ? generateOptionsFromCodes(customerRank)
      : [];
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
      id: "CustomerCode",
      accessorKey: "customerCode",
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title="Mã khách hàng" />
      ),
      cell: ({ cell }) => {
        const customerCode = cell.getValue<Customer["customerCode"]>() || "";
        return <div>{customerCode}</div>;
      },
      meta: {
        label: "Mã khách hàng",
        placeholder: "Tìm kiếm mã khách hàng...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "Name",
      accessorKey: "name",
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title="Tên khách hàng" />
      ),
      cell: ({ cell }) => {
        const name = cell.getValue<Customer["name"]>() || "";
        const short = name.length > 50 ? name.slice(0, 50) + "..." : name;
        return (
          <div
            className="truncate max-w-[300px] whitespace-nowrap overflow-hidden"
            title={name}
          >
            {short}
          </div>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: "Tên khách hàng",
        placeholder: "Tìm tên khách hàng, email, số điện thoại",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "Email",
      accessorKey: "email",
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title="Email" />
      ),
      cell: ({ cell }) => {
        const email = cell.getValue<Customer["email"]>() || "";
        const short = email.length > 50 ? email.slice(0, 50) + "..." : email;
        return (
          <div
            className="truncate max-w-[300px] whitespace-nowrap overflow-hidden"
            title={email}
          >
            {short}
          </div>
        );
      },
      meta: {
        label: "Email",
        placeholder: "Tìm kiếm email...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "PhoneNumber",
      accessorKey: "phoneNumber",
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title="Số điện thoại" />
      ),
      cell: ({ cell }) => <div>{cell.getValue<Customer["phoneNumber"]>()}</div>,
      meta: {
        label: "Số điện thoại",
        placeholder: "Tìm kiếm số điện thoại...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "customerGroup",
      accessorKey: "customerGroup",
      header: "Nhóm khách hàng",
      enableColumnFilter: true,
      meta: {
        label: "Nhóm khách hàng",
        variant: "multiSelect",
        options: customerGroupOptions,
      },
      cell: ({ cell }) => {
        const customerGroup = cell.getValue<Customer["customerGroup"]>() || "";
        const getColor = (customerGroup: string) => {
          const color = getCustomerGroupColor(customerGroup);
          return color;
        };
        const getLabel = (customerGroup: string) => {
          const label = customerGroupOptions.find(
            (option) => option.value === customerGroup
          )?.label;
          return label;
        };

        return (
          <Badge variant="outline" className={` ${getColor(customerGroup)}`}>
            {getLabel(customerGroup)}
          </Badge>
        );
      },
    },
    {
      id: "customerRank",
      accessorKey: "rank",
      header: "Hạng khách hàng",
      enableColumnFilter: true,
      cell: ({ cell }) => {
        const customerRank = cell.getValue<Customer["rank"]>() || "";
        const getColor = (customerRank: string) => {
          const color = getCustomerRankColor(customerRank);
          return color;
        };
        const getLabel = (customerRank: string) => {
          const label = customerRankOptions.find(
            (option) => option.value === customerRank
          )?.label;
          return label;
        };
        return (
          <Badge variant="outline" className={` ${getColor(customerRank)}`}>
            {getLabel(customerRank)}
          </Badge>
        );
      },
      meta: {
        label: "Hạng khách hàng",
        variant: "multiSelect",
        options: customerRankOptions,
      },
    },
    {
      id: "status",
      accessorKey: "status",
      header: "Trạng thái",
      cell: ({ cell }) => {
        const currentStatus = cell.getValue<Customer["status"]>() || "";
        const color = getStatusStyle(currentStatus);
        return (
          <Badge
            variant="outline"
            className={` flex items-center gap-1 px-2 py-1 ${color}`}
          >
            {statusCode[currentStatus as keyof typeof statusCode] ||
              "Không xác định"}
          </Badge>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: "Trạng thái",
        variant: "multiSelect",
        options: [
          { label: "Đang hoạt động", value: "ACT" },
          { label: "Ngừng hoạt động", value: "INA" },
        ],
      },
    },
    {
      id: "createdOn",
      accessorKey: "createdOn",
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title="Ngày tạo" />
      ),
      cell: ({ cell }) => {
        const date = cell.getValue<Customer["createdOn"]>();
        if (!date) return <div>-</div>;
        return <div>{new Date(date).toLocaleDateString("vi-VN")}</div>;
      },
      enableColumnFilter: true,
      meta: {
        label: "Ngày tạo",
        variant: "dateRange",
      },
    },
    {
      id: "actions",
      header: "Thao tác",
      cell: ({ row }) => (
        <CellAction
          data={row.original}
          onEdit={onEdit}
          onDelete={onDelete}
          onViewChildren={onViewChildren}
        />
      ),
    },
  ];
};
