"use client";

import React, { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { OrderHistoryTable } from "@/features/sale/customer-list/components/order-history-table";
import { createColumns } from "@/features/sale/customer-list/components/order-history-table/columns";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCustomerUpdateController } from "@/features/sale/customer-list/hooks/use-customer-update-controller";

export default function CustomerOrdersPage() {
  const { data, state, modal } = useCustomerUpdateController();

  // Truyền handler xoá vào columns (nếu bảng có action)
  const columns = useMemo(() => createColumns(), []);

  if (state.errorMessage) {
    return (
      <Card className="bg-gray-50">
        <CardContent className="pt-6">
          <div className="text-center text-red-600">{state.errorMessage}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      {state.isLoading ? (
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
          data={data.orders}
          totalItems={data.total}
          columns={columns}
        />
      )}

      <ConfirmDialog
        open={modal.isDeleteOpen}
        title="Xác nhận hủy đơn hàng"
        description={
          modal.orderToDelete ? (
            <>Bạn có chắc chắn muốn hủy đơn hàng này không?</>
          ) : null
        }
        onConfirm={modal.confirmDelete}
        onCancel={modal.cancelDelete}
        confirmLabel="Hủy đơn hàng"
        className="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
}
