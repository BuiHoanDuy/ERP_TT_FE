"use client";

import { useMemo } from "react";
import { FullScreenLoading } from "@/components/ui/loading";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CustomerFormModal } from "./customer-form";
import { CustomerListingContent } from "./customer-listing-content";
import { createCustomerColumns } from "./customer-tables/columns";
import { useCustomerListController } from "./hooks/use-customer-list-controller";

export default function CustomerListingPage() {
  const { ui, data, actions, table, mutationState } =
    useCustomerListController();

  const columns = useMemo(() => {
    if (!data.customerGroups.length) return [];
    return createCustomerColumns(
      table.pageNum,
      table.pageSize,
      actions.handleEdit,
      actions.openDelete,
      actions.handleViewChildren,
      data.customerGroups,
      data.customerRanks
    );
  }, [
    table.pageNum,
    table.pageSize,
    actions.handleEdit,
    actions.openDelete,
    actions.handleViewChildren,
    data.customerGroups,
    data.customerRanks,
  ]);

  if (ui.isLoading) return <FullScreenLoading />;

  if (!data.customerGroups.length) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Chưa có dữ liệu nhóm khách hàng để hiển thị khách hàng.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <CustomerListingContent
        customers={data.customers}
        totalItems={data.total}
        columns={columns}
        onAdd={() => ui.setIsCreateModalOpen(true)}
      />

      <CustomerFormModal
        isOpen={ui.isCreateModalOpen}
        onClose={() => ui.setIsCreateModalOpen(false)}
        onSubmit={actions.handleCreate}
        title="Thêm khách hàng"
        isLoading={mutationState.isCreating}
        isUpdate={false}
      />

      <ConfirmDialog
        open={ui.isDeleteModalOpen}
        title="Xác nhận xóa khách hàng"
        description={
          ui.customerToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa khách hàng{" "}
              <span className="font-bold">{ui.customerToDelete.name}</span>?
              Hành động này không thể hoàn tác.
            </>
          ) : undefined
        }
        onConfirm={ui.handleConfirmDelete}
        onCancel={ui.handleCancelDelete}
        confirmLabel="Xóa"
        className="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
}
