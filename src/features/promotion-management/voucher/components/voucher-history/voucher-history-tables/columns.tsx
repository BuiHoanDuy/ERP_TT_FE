"use client";

import { VoucherHistory } from "@/types/voucher";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";

export const createVoucherHistoryColumns = (
  pageNum: number,
  pageSize: number
): ColumnDef<VoucherHistory, any>[] => {
  const baseIndex = (pageNum - 1) * pageSize;
  return [
    {
      id: "index",
      header: "Stt",
      size: 50,
      cell: ({ row }) => {
        return <div>{baseIndex + row.index + 1}</div>;
      },
    },
    {
      id: "search",
      accessorKey: "customerName",
      header: "Khách hàng",
      cell: ({ cell }) => {
        const customerName = cell.getValue<string>();
        return <div className="text-left">{customerName || ""}</div>;
      },
      enableColumnFilter: true,
      meta: {
        label: "Khách hàng",
        placeholder: "Nhập để tìm kiếm...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "orderCode",
      accessorKey: "orderCode",
      header: "Đơn hàng",
      cell: ({ cell }) => {
        const orderCode = cell.getValue<string>();
        return <div className="text-left">{orderCode || ""}</div>;
      },
      meta: {
        label: "Đơn hàng",
      },
    },
    {
      id: "note",
      accessorKey: "note",
      header: "Ghi chú",
      cell: ({ cell }) => {
        const note = cell.getValue<string>();
        return <div className="text-left">{note || ""}</div>;
      },
      meta: {
        label: "Ghi chú",
      },
    },
    {
      id: "usedDate",
      accessorKey: "usedDate",
      header: "Ngày sử dụng",
      cell: ({ cell }) => {
        const usedDate = cell.getValue<string>();
        return (
          <div className="text-left">
            {dayjs(usedDate).format("DD/MM/YYYY") || ""}
          </div>
        );
      },
      meta: {
        label: "Ngày sử dụng",
      },
    },
    {
      id: "createdBy",
      accessorKey: "createdBy",
      header: "Người tạo",
      cell: ({ cell }) => {
        const createdBy = cell.getValue<string>();
        return <div className="text-left">{createdBy || ""}</div>;
      },
      meta: {
        label: "Người tạo",
      },
    },
    {
      id: "createdOn",
      accessorKey: "createdOn",
      header: "Ngày tạo",
      cell: ({ cell }) => {
        const createdOn = cell.getValue<string>();
        return (
          <div className="text-left">
            {dayjs(createdOn).format("DD/MM/YYYY") || ""}
          </div>
        );
      },
      meta: {
        label: "Ngày tạo",
      },
    },
  ];
};
