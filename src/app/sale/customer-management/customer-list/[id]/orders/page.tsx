"use client";

import { useParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useGetOrdersOfUserQuery } from "@/store/features/order/orderApi";
import { OrderHistoryTable } from "@/features/sale/customer-list/components/order-history-table";
import { createColumns } from "@/features/sale/customer-list/components/order-history-table/columns";
import { Order } from "@/types/order";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";

export default function OrdersTabPage() {
  const { id } = useParams();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);

  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "", sortDirection: "asc" };
      }
      try {
        let sortArray: { id: string; desc: boolean }[];
        if (Array.isArray(sortParam)) {
          sortArray = sortParam;
        } else if (typeof sortParam === "string") {
          sortArray = JSON.parse(sortParam);
        } else {
          return { sortBy: "", sortDirection: "asc" };
        }
        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "", sortDirection: "asc" };
        }
        const { id, desc } = sortArray[0];
        return {
          sortBy: id,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "", sortDirection: "asc" };
      }
    },
    []
  );
  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );
  const [fromDate] = useQueryState("fromDate", parseAsString.withDefault(""));
  const [toDate] = useQueryState("toDate", parseAsString.withDefault(""));

  const {
    data: ordersData,
    isLoading,
    error,
  } = useGetOrdersOfUserQuery({
    customerId: id as string,
    params: {
      pageNum,
      pageSize,
      sortBy,
      sortDirection,
      fromDate,
      toDate,
      status,
    },
  });

  const orders = ordersData?.data || [];
  const totalOrders = ordersData?.total || 0;

  const handleConfirmDelete = () => {
    if (orderToDelete) {
      // TODO: Implement actual delete API call here
      toast.success("Hủy đơn hàng thành công");
    }
    setIsDeleteModalOpen(false);
    setOrderToDelete(null);
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setOrderToDelete(null);
  };

  const columns = useMemo(() => createColumns(), []);

  if (error) {
    return (
      <Card className="bg-gray-50">
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            Có lỗi xảy ra khi tải dữ liệu đơn hàng
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      <div>
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[200px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">
                Đang tải dữ liệu đơn hàng...
              </p>
            </div>
          </div>
        ) : (
          <OrderHistoryTable
            data={orders}
            totalItems={totalOrders}
            columns={columns}
          />
        )}
      </div>

      <ConfirmDialog
        open={isDeleteModalOpen}
        title="Xác nhận hủy đơn hàng"
        description={
          orderToDelete ? (
            <div>
              <p>Bạn có chắc chắn muốn hủy đơn hàng này không?</p>
              <div className="mt-2 p-2 bg-gray-50 rounded">
                <p>
                  <strong>Mã đơn hàng:</strong> {orderToDelete.orderCode}
                </p>
                <p>
                  <strong>Ngày đặt:</strong>{" "}
                  {new Date(orderToDelete.orderDate).toLocaleDateString(
                    "vi-VN"
                  )}
                </p>
                <p>
                  <strong>Tổng tiền:</strong>{" "}
                  {orderToDelete.totalAT?.toLocaleString("vi-VN")} VNĐ
                </p>
                <p>
                  <strong>Trạng thái thanh toán:</strong>{" "}
                  {orderToDelete.paymentStatus}
                </p>
                <p>
                  <strong>Trạng thái giao hàng:</strong>{" "}
                  {orderToDelete.shippingStatus}
                </p>
              </div>
              <p className="mt-2 text-sm text-red-600">
                Hành động này không thể hoàn tác.
              </p>
            </div>
          ) : null
        }
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        confirmLabel="Hủy đơn hàng"
        className="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
}
