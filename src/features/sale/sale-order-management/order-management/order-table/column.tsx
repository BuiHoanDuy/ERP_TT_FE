"use client";

import { OrderDisplay } from "@/types/order";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";

const orderStatusMap: Record<
  string,
  { label: string; className: string; dotColor: string }
> = {
  PLD: {
    label: "Đã đặt",
    className: "bg-green-100 text-green-700",
    dotColor: "bg-green-500",
  },
  CNF: {
    label: "Đã xác nhận",
    className: "bg-gray-200 text-gray-700",
    dotColor: "bg-gray-500",
  },
  PRC: {
    label: "Đang xử lý",
    className: "bg-orange-100 text-orange-700",
    dotColor: "bg-red-500",
  },
  CMP: {
    label: "Hoàn thành",
    className: "bg-green-200 text-green-700",
    dotColor: "bg-green-600",
  },
  CNL: {
    label: "Đã hủy",
    className: "bg-yellow-100 text-yellow-700",
    dotColor: "bg-yellow-500",
  },
  RET: {
    label: "Đã trả hàng",
    className: "bg-blue-100 text-blue-700",
    dotColor: "bg-blue-500",
  },
};

const paymentStatusMap: Record<
  string,
  { label: string; className: string; dotColor: string }
> = {
  PND: {
    label: "Chưa thanh toán",
    className: "bg-gray-200 text-gray-700",
    dotColor: "bg-gray-500",
  },
  PPD: {
    label: "Thanh toán một phần",
    className: "bg-orange-100 text-orange-700",
    dotColor: "bg-orange-500",
  },
  PAI: {
    label: "Đã thanh toán",
    className: "bg-green-100 text-green-700",
    dotColor: "bg-green-500",
  },
  CNL: {
    label: "Thanh toán bị hủy",
    className: "bg-yellow-100 text-yellow-700",
    dotColor: "bg-yellow-500",
  },
  FLD: {
    label: "Thanh toán thất bại",
    className: "bg-blue-100 text-blue-700",
    dotColor: "bg-blue-500",
  },
  REF: {
    label: "Đã hoàn tiền",
    className: "bg-green-200 text-green-700",
    dotColor: "bg-green-600",
  },
};

export const createColumns = (
  pageNum: number,
  pageSize: number
): ColumnDef<OrderDisplay>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "Mã đơn hàng",
    accessorKey: "orderCode",
    header: "MÃ ĐƠN HÀNG",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words font-bold text-blue-600">
        {cell.getValue() as string}
      </div>
    ),
  },
  {
    id: "Tên khách hàng",
    accessorKey: "customerName",
    header: "TÊN KHÁCH HÀNG",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
  },
  {
    id: "Số điện thoại",
    accessorKey: "phoneNumber",
    header: "SỐ ĐIỆN THOẠI",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
  },
  {
    id: "CreatedOn",
    accessorKey: "createdOn",
    enableSorting: true,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="NGÀY TẠO ĐƠN" />
    ),
    meta: { label: "Ngày tạo đơn" },
    cell: ({ cell }) => {
      const dateStr = cell.getValue<string>();
      if (!dateStr) return <div>-</div>;
      const date = new Date(dateStr);
      return (
        <div>
          {date.toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </div>
      );
    },
  },
  {
    id: "Số lượng sản phẩm",
    accessorKey: "productQuantity",
    header: "SỐ LƯỢNG SẢN PHẨM",
    cell: ({ cell }) => (
      <div className="text-center">{cell.getValue() as number}</div>
    ),
  },
  {
    id: "Trạng thái đơn hàng",
    accessorKey: "orderStatus",
    header: "TRẠNG THÁI ĐƠN HÀNG",
    cell: ({ cell }) => {
      const status = cell.getValue() as string;
      const { label, className } = orderStatusMap[status] ?? {
        label: "Không xác định",
        className: "bg-red-100 text-red-800 border-red-200",
      };
      return (
        <Badge variant="outline" className={`capitalize ${className} w-30`}>
          {label}
        </Badge>
      );
    },
  },
  {
    id: "Trạng thái thanh toán",
    accessorKey: "paymentStatus",
    header: "TRẠNG THÁI THANH TOÁN",
    cell: ({ cell }) => {
      const status = cell.getValue() as string;
      const { label, className } = paymentStatusMap[status] ?? {
        label: "Không xác định",
        className: "bg-red-100 text-red-800 border-red-200",
      };
      return (
        <Badge variant="outline" className={`capitalize ${className} w-30`}>
          {label}
        </Badge>
      );
    },
  },
  {
    id: "Tổng tiền",
    accessorKey: "totalAmount",
    header: "TỔNG TIỀN",
    cell: ({ row }) => {
      const { totalAmount, currency } = row.original as {
        totalAmount: string | number;
        currency: string;
      };
      const value = Number(totalAmount) || 0;
      const normalizedCurrency = currency?.toUpperCase();

      if (normalizedCurrency === "USD") {
        return (
          <div>
            $
            {value.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        );
      } else if (normalizedCurrency === "VND") {
        return (
          <div>
            {value.toLocaleString("vi-VN", {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            })}{" "}
            VNĐ
          </div>
        );
      }

      return (
        <div>
          {value.toLocaleString("vi-VN")} {normalizedCurrency}
        </div>
      );
    },
  },
];
