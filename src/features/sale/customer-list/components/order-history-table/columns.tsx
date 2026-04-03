"use client";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Order } from "@/types/order";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Calendar, Truck, CreditCard, FileText } from "lucide-react";
import dayjs from "dayjs";
import { formatVietnameseDong } from "@/utils/currency";
// Order Actions Component

export const createColumns = (): ColumnDef<Order>[] => [
  {
    id: "OrderCode",
    accessorKey: "orderCode",
    header: ({ column }: { column: Column<Order, unknown> }) => (
      <DataTableColumnHeader column={column} title="Mã đơn hàng" />
    ),
    cell: ({ cell }) => {
      const orderId = cell.getValue<Order["orderCode"]>() || "";
      return <div className="font-medium">{orderId}</div>;
    },
    meta: {
      label: "Mã đơn hàng",
      placeholder: "Tìm kiếm mã đơn hàng...",
      variant: "text",
      icon: FileText as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableSorting: false,
  },
  {
    id: "OrderDate",
    accessorKey: "orderDate",
    header: ({ column }: { column: Column<Order, unknown> }) => (
      <DataTableColumnHeader column={column} title="Ngày đặt" />
    ),
    cell: ({ cell }) => {
      const orderDate = cell.getValue<Order["orderDate"]>();
      return (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span>{dayjs(orderDate).format("DD/MM/YYYY")}</span>
        </div>
      );
    },
  },
  {
    id: "TotalAT",
    accessorKey: "totalAT",
    header: ({ column }: { column: Column<Order, unknown> }) => (
      <DataTableColumnHeader column={column} title="Tổng tiền" />
    ),
    cell: ({ cell }) => {
      const totalAT = cell.getValue<Order["totalAT"]>();
      return (
        <div className="flex items-center space-x-2">
          <span className="font-medium">{formatVietnameseDong(totalAT)}</span>
        </div>
      );
    },
  },
  {
    id: "PaymentStatus",
    accessorKey: "paymentStatus",
    header: ({ column }: { column: Column<Order, unknown> }) => (
      <DataTableColumnHeader column={column} title="Trạng thái thanh toán" />
    ),
    cell: ({ cell }) => {
      const paymentStatus = cell.getValue<Order["paymentStatus"]>();
      const getStatusStyle = (status: string) => {
        switch (status) {
          case "PAID":
          case "PAI":
            return "bg-green-100 text-green-800 border-green-200";
          case "PARTIALLY_PAID":
          case "PPD":
            return "bg-blue-100 text-blue-800 border-blue-200";
          case "UNPAID":
          case "PND":
            return "bg-red-100 text-red-800 border-red-200";
          case "REFUNDED":
          case "REF":
            return "bg-orange-100 text-orange-800 border-orange-200";
          case "FAILED":
          case "FLD":
            return "bg-red-100 text-red-800 border-red-200";
          default:
            return "bg-gray-100 text-gray-800 border-gray-200";
        }
      };

      const getStatusText = (status: string) => {
        switch (status) {
          case "PAID":
          case "PAI":
            return "Đã thanh toán";
          case "PARTIALLY_PAID":
          case "PPD":
            return "Thanh toán 1 phần";
          case "UNPAID":
          case "PND":
            return "Chưa thanh toán";
          case "REFUNDED":
          case "REF":
            return "Đã hoàn tiền";
          case "FAILED":
          case "FLD":
            return "Thanh toán thất bại";
          default:
            return status;
        }
      };

      return (
        <div className="flex items-center space-x-2">
          <CreditCard className="w-4 h-4 text-muted-foreground" />
          <Badge className={getStatusStyle(paymentStatus)}>
            {getStatusText(paymentStatus)}
          </Badge>
        </div>
      );
    },
  },
  {
    id: "ShippingStatus",
    accessorKey: "shippingStatus",
    header: ({ column }: { column: Column<Order, unknown> }) => (
      <DataTableColumnHeader column={column} title="Trạng thái giao hàng" />
    ),
    cell: ({ cell }) => {
      const shippingStatus = cell.getValue<Order["shippingStatus"]>();
      const getStatusStyle = (status: string) => {
        switch (status) {
          case "DELIVERED":
          case "DLV":
            return "bg-green-100 text-green-800 border-green-200";
          case "IN_TRANSIT":
          case "SHP":
            return "bg-blue-100 text-blue-800 border-blue-200";
          case "PENDING":
          case "PND":
            return "bg-yellow-100 text-yellow-800 border-yellow-200";
          case "PACKED":
          case "PKD":
            return "bg-purple-100 text-purple-800 border-purple-200";
          case "COMPLETED":
          case "CMP":
            return "bg-green-100 text-green-800 border-green-200";
          case "CANCELLED":
          case "CNL":
            return "bg-red-100 text-red-800 border-red-200";
          case "RETURNED":
          case "RET":
            return "bg-orange-100 text-orange-800 border-orange-200";
          default:
            return "bg-gray-100 text-gray-800 border-gray-200";
        }
      };

      const getStatusText = (status: string) => {
        switch (status) {
          case "DELIVERED":
          case "DLV":
            return "Đã giao";
          case "IN_TRANSIT":
          case "SHP":
            return "Đang giao";
          case "PENDING":
          case "PND":
            return "Chờ xử lý";
          case "PACKED":
          case "PKD":
            return "Đã đóng gói";
          case "COMPLETED":
          case "CMP":
            return "Hoàn thành";
          case "CANCELLED":
          case "CNL":
            return "Đã hủy";
          case "RETURNED":
          case "RET":
            return "Đã trả hàng";
          default:
            return status;
        }
      };

      return (
        <div className="flex items-center space-x-2">
          <Truck className="w-4 h-4 text-muted-foreground" />
          <Badge className={getStatusStyle(shippingStatus)}>
            {getStatusText(shippingStatus)}
          </Badge>
        </div>
      );
    },
  },
  {
    id: "Note",
    accessorKey: "note",
    header: ({ column }: { column: Column<Order, unknown> }) => (
      <DataTableColumnHeader column={column} title="Ghi chú" />
    ),
    cell: ({ cell }) => {
      const note = cell.getValue<Order["note"]>();
      const shortNote =
        note && note.length > 50 ? note.slice(0, 50) + "..." : note;
      return (
        <div className="max-w-[200px] truncate" title={note}>
          {shortNote || "-"}
        </div>
      );
    },
  },
  {
    id: "TotalTax",
    accessorKey: "totalTax",
    header: ({ column }: { column: Column<Order, unknown> }) => (
      <DataTableColumnHeader column={column} title="VAT" />
    ),
    cell: ({ cell }) => {
      const totalTax = cell.getValue<Order["totalTax"]>();
      return totalTax ? (
        <div className="flex items-center justify-center">
          <span>{formatVietnameseDong(totalTax)}</span>
        </div>
      ) : (
        <div className="text-muted-foreground">-</div>
      );
    },
  },
];
