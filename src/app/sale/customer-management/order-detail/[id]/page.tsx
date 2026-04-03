"use client";

import { useGetOrderDetailQuery } from "@/store/features/order/orderApi";
import { useParams, useRouter } from "next/navigation";
import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle, Loader2, XCircle } from "lucide-react";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { ColumnDef, Column } from "@tanstack/react-table";
import dayjs from "dayjs";

// Define the type for order items
interface OrderItem {
  id?: string;
  productCode: string;
  productName: string;
  quantity: number;
  priceBT?: number;
  discountType?: string;
  discountBT?: number;
  tax?: number;
  totalAT?: number;
}

// Create column definitions for the order items table
const createColumns = (currency: string): ColumnDef<OrderItem>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{row.index + 1}</div>;
    },
  },
  {
    id: "productCode",
    accessorKey: "productCode",
    header: ({ column }: { column: Column<OrderItem, unknown> }) => (
      <DataTableColumnHeader column={column} title="Mã sản phẩm" />
    ),
    cell: ({ cell }) => {
      const productCode = cell.getValue<string>();
      return <div className="font-medium">{productCode}</div>;
    },
    meta: {
      label: "Mã sản phẩm",
      placeholder: "Tìm kiếm mã sản phẩm...",
      variant: "text",
    },
  },
  {
    id: "productName",
    accessorKey: "productName",
    header: ({ column }: { column: Column<OrderItem, unknown> }) => (
      <DataTableColumnHeader column={column} title="Tên sản phẩm" />
    ),
    cell: ({ cell }) => {
      const productName = cell.getValue<string>();
      const shortName =
        productName.length > 50
          ? productName.slice(0, 50) + "..."
          : productName;
      return (
        <div
          className="truncate max-w-[300px] whitespace-nowrap overflow-hidden"
          title={productName}
        >
          {shortName}
        </div>
      );
    },
    meta: {
      label: "Tên sản phẩm",
      placeholder: "Tìm kiếm tên sản phẩm...",
      variant: "text",
    },
  },
  {
    id: "quantity",
    accessorKey: "quantity",
    header: ({ column }: { column: Column<OrderItem, unknown> }) => (
      <DataTableColumnHeader column={column} title="Số lượng" />
    ),
    cell: ({ cell }) => {
      const quantity = cell.getValue<number>();
      return <div className="text-center">{quantity}</div>;
    },
    meta: {
      label: "Số lượng",
      placeholder: "Tìm kiếm số lượng...",
      variant: "number",
    },
  },
  {
    id: "priceBT",
    accessorKey: "priceBT",
    header: ({ column }: { column: Column<OrderItem, unknown> }) => (
      <DataTableColumnHeader column={column} title="Giá chưa bao gồm thuế" />
    ),
    cell: ({ cell }) => {
      const price = cell.getValue<number>();
      return (
        <div className="text-right">
          {price?.toLocaleString("vi-VN")} {currency}
        </div>
      );
    },
    meta: {
      label: "Giá chưa bao gồm thuế",
      placeholder: "Tìm kiếm giá...",
      variant: "number",
    },
  },
  {
    id: "discountType",
    accessorKey: "discountType",
    header: ({ column }: { column: Column<OrderItem, unknown> }) => (
      <DataTableColumnHeader column={column} title="Loại giảm giá" />
    ),
    cell: ({ cell }) => {
      const discountType = cell.getValue<string>();
      return <div>{discountType || "-"}</div>;
    },
    meta: {
      label: "Loại giảm giá",
      placeholder: "Tìm kiếm loại giảm giá...",
      variant: "text",
    },
  },
  {
    id: "discountBT",
    accessorKey: "discountBT",
    header: ({ column }: { column: Column<OrderItem, unknown> }) => (
      <DataTableColumnHeader column={column} title="Giảm giá" />
    ),
    cell: ({ cell }) => {
      const discount = cell.getValue<number>();
      return (
        <div className="text-right">
          {discount?.toLocaleString("vi-VN")} {currency}
        </div>
      );
    },
    meta: {
      label: "Giảm giá",
      placeholder: "Tìm kiếm giảm giá...",
      variant: "number",
    },
  },
  {
    id: "tax",
    accessorKey: "tax",
    header: ({ column }: { column: Column<OrderItem, unknown> }) => (
      <DataTableColumnHeader column={column} title="Thuế" />
    ),
    cell: ({ cell }) => {
      const tax = cell.getValue<number>();
      return (
        <div className="text-right">
          {tax?.toLocaleString("vi-VN")} {currency}
        </div>
      );
    },
    meta: {
      label: "Thuế",
      placeholder: "Tìm kiếm thuế...",
      variant: "number",
    },
  },
  {
    id: "totalAT",
    accessorKey: "totalAT",
    header: ({ column }: { column: Column<OrderItem, unknown> }) => (
      <DataTableColumnHeader column={column} title="Tổng sau thuế" />
    ),
    cell: ({ cell }) => {
      const total = cell.getValue<number>();
      return (
        <div className="text-right font-semibold">
          {total?.toLocaleString("vi-VN")} {currency}
        </div>
      );
    },
    meta: {
      label: "Tổng sau thuế",
      placeholder: "Tìm kiếm tổng...",
      variant: "number",
    },
  },
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const {
    data: orderDetailData,
    isLoading,
    error,
  } = useGetOrderDetailQuery(id as string);

  // Create columns with currency from order data
  const columns = useMemo(() => {
    if (!orderDetailData?.data) return [];
    return createColumns(orderDetailData.data.currency || "VND");
  }, [orderDetailData?.data]);

  // Setup data table
  const { table } = useDataTable({
    data: orderDetailData?.data?.items || [],
    columns,
    pageCount: 1, // No pagination needed for order detail
    shallow: false,
    debounceMs: 500,
  });
  const getStatusText = (status: string) => {
    switch (status) {
      case "CNF":
        return "Đã xác nhận";
      case "PRC":
        return "Đang xử lý";
      case "CMP":
        return "Đã hoàn thành";
      case "CNL":
        return "Đã hủy";
      case "RET":
        return "Đã trả hàng";
      default:
        return status;
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case "CNF":
        return "bg-green-500 text-white";
      case "PRC":
        return "bg-yellow-500 text-white";
      case "CMP":
        return "bg-green-500 text-white";
      case "CNL":
        return "bg-red-500 text-white";
      case "RET":
        return "bg-red-500 text-white";
    }
  };
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "CNF":
        return <CheckCircle className="w-4 h-4" />;
      case "PRC":
        return <Loader2 className="w-4 h-4" />;
      case "CMP":
        return <CheckCircle className="w-4 h-4" />;
      case "CNL":
        return <XCircle className="w-4 h-4" />;
      case "RET":
        return <XCircle className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Đang tải chi tiết hóa đơn...</p>
        </div>
      </div>
    );
  }

  if (error || !orderDetailData?.data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-500 mb-4">Không thể tải chi tiết hóa đơn</p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại
          </Button>
        </div>
      </div>
    );
  }

  const orderDetail = orderDetailData.data;

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Chi tiết Hóa đơn #{orderDetail.id}
        </h1>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại
        </Button>
      </div>

      {/* General Invoice Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Thông tin chung
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">
                  Ngày đặt hàng:
                </span>
                <span>{dayjs(orderDetail.orderDate).format("DD/MM/YYYY")}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">Nhân viên ID:</span>
                <span>{orderDetail.employeeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">Chi nhánh ID:</span>
                <span>{orderDetail.shopId}</span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">
                  Kênh bán hàng:
                </span>
                <span>{orderDetail.channel}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">Trạng thái:</span>
                <Badge
                  variant="outline"
                  className={getStatusColor(orderDetail.status)}
                >
                  {getStatusIcon(orderDetail.status)}{" "}
                  {getStatusText(orderDetail.status)}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-600">
                  Tiền vận chuyển:
                </span>
                <span>
                  {orderDetail.freight?.toLocaleString("vi-VN")}{" "}
                  {orderDetail.currency}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Details Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">
            Chi tiết sản phẩm
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            table={table}
            totalRecords={orderDetail.items?.length || 0}
          >
            <DataTableToolbar table={table} />
          </DataTable>
        </CardContent>
      </Card>

      {/* Summary Section */}
      <div className="flex justify-end">
        <Card className="w-80">
          <CardContent className="pt-6">
            <div className="space-y-3 text-right">
              <div className="flex justify-between">
                <span className="text-gray-600">Tổng trước thuế:</span>
                <span>
                  {orderDetail.subtotalBT?.toLocaleString("vi-VN")}{" "}
                  {orderDetail.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Giảm giá:</span>
                <span>
                  {orderDetail.discountBT?.toLocaleString("vi-VN")}{" "}
                  {orderDetail.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Thuế:</span>
                <span>
                  {orderDetail.totalTax?.toLocaleString("vi-VN")}{" "}
                  {orderDetail.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Vận chuyển:</span>
                <span>
                  {orderDetail.freight?.toLocaleString("vi-VN")}{" "}
                  {orderDetail.currency}
                </span>
              </div>
              <div className="border-t pt-2">
                <div className="text-lg font-semibold text-gray-900">
                  Tổng cộng: {orderDetail.totalAT?.toLocaleString("vi-VN")}{" "}
                  {orderDetail.currency}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
