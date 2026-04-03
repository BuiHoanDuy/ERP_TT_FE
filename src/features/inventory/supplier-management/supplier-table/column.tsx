"use client";

import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { Supplier } from "@/types/supplier";
import { CATEGORY_OPTIONS } from "./options";
import { generateOptionsFromCodes, getStatusStyle } from "@/utils";
import { statusCode } from "@/constants/code";
import { Code } from "@/types/code";
import { Text } from "lucide-react";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  supplierGroups: Code[],
  onEdit?: (data: Supplier) => void,
  onDelete?: (data: Supplier) => void,
  onView?: (data: Supplier) => void
): ColumnDef<Supplier>[] => {
  const supplierGroup = generateOptionsFromCodes(supplierGroups);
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
      id: "SupplierCode",
      accessorKey: "SupplierCode",
      header: "MÃ NHÀ CUNG CẤP",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words">
          {cell.getValue<Supplier["SupplierCode"]>()}
        </div>
      ),
      meta: {
        label: "Mã nhà cung cấp",
        variant: "text",
      },
    },
    {
      id: "search",
      accessorKey: "Name",
      header: "TÊN NHÀ CUNG CẤP",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words">
          {cell.getValue<Supplier["Name"]>()}
        </div>
      ),
      meta: {
        label: "Tên nhà cung cấp",
        placeholder: "Nhập để tìm kiếm",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
      enableColumnFilter: true,
    },
    {
      id: "supplierGroup",
      accessorKey: "SupplierGroup",
      header: "NHÓM NHÀ CUNG CẤP",
      cell: ({ cell }) => {
        const value = cell.getValue<Supplier["SupplierGroup"]>();
        const matched = supplierGroups?.find((c) => c.Code === value);
        console.log("s", supplierGroups, value, matched);
        return (
          <div>
            {" "}
            {matched?.DisplayAs || matched?.Description || "Không xác định"}
          </div>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: "Nhóm nhà cung cấp",
        variant: "multiSelect",
        options: supplierGroup,
      },
    },
    {
      id: "Email",
      accessorKey: "Email",
      header: "EMAIL",
      cell: ({ cell }) => (
        <div className="break-words">{cell.getValue<Supplier["Email"]>()}</div>
      ),
      meta: {
        label: "Email",
        placeholder: "Nhập để tìm kiếm...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "PhoneNumber",
      accessorKey: "PhoneNumber",
      header: "SỐ ĐIỆN THOẠI",
      cell: ({ cell }) => <div>{cell.getValue<Supplier["PhoneNumber"]>()}</div>,
      meta: {
        label: "Số điện thoại",
        variant: "text",
      },
    },
    {
      id: "TotalOrder",
      accessorKey: "TotalOrder",
      header: "TỔNG ĐƠN HÀNG",
      cell: ({ cell }) => {
        return <div className="break-words">{cell.getValue() as string}</div>;
      },
      meta: {
        label: "Tổng đơn hàng",
        variant: "text",
      },
    },
    {
      id: "TotalValue",
      accessorKey: "TotalValue",
      header: "TỔNG GIÁ TRỊ ĐÃ ĐẶT",
      cell: ({ cell }) => {
        return <div className="break-words">{cell.getValue() as string}</div>;
      },
      meta: {
        label: "Tổng giá trị đã đặt",
        variant: "text",
      },
    },
    {
      id: "DebtLimit",
      accessorKey: "DebtLimit",
      header: "NỢ HIỆN TẠI",
      cell: ({ cell }) => <div>{cell.getValue<Supplier["DebtLimit"]>()}</div>,
      meta: {
        label: "Nợ hiện tại",
        variant: "text",
      },
    },
    {
      id: "Status",
      accessorKey: "Status",
      header: "TRẠNG THÁI",
      cell: ({ cell }) => {
        const status = cell.getValue<Supplier["Status"]>();
        const color = getStatusStyle(status);
        return (
          <Badge
            variant="outline"
            className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
          >
            {statusCode[status as keyof typeof statusCode] || "Không xác định"}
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
      header: "Thao tác",
      cell: ({ row }) => (
        <CellAction
          data={row.original}
          onEdit={onEdit}
          onDelete={onDelete}
          onView={onView}
        />
      ),
    },
  ];
};
