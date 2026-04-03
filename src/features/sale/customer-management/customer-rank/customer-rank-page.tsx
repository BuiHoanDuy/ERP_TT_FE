"use client";

import { useState } from "react";
import { CustomerRankListingContent } from "./customer-rank-listing-content";
import { createColumns } from "./customer-rank-table/column";
import {
  useDeleteCustomerRankMutation,
  useGetCustomerRankQuery,
} from "@/store/features/customer/customerApi";
import { parseAsInteger, useQueryState } from "nuqs";
import { useSearchParams } from "next/navigation";
import { CustomerRank } from "@/types/customer";
import { CustomerRankFormModal } from "./customer-rank-table/customer-rank-modal/customer-rank-modal";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function CustomerRankPage() {
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword") || "";

  const { data: response, refetch } = useGetCustomerRankQuery({
    pageNum,
    pageSize,
    keyword,
  });

  const [deleteCustomerRank] = useDeleteCustomerRankMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingData, setEditingData] = useState<CustomerRank | null>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<CustomerRank | null>(null);

  const handleAdd = () => {
    setEditingData(null);
    setIsModalOpen(true);
  };

  const handleEdit = (group: CustomerRank) => {
    setEditingData(group);
    setIsModalOpen(true);
  };

  const handleAskDelete = (group: CustomerRank) => {
    setGroupToDelete(group);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!groupToDelete) return;

    try {
      const res = await deleteCustomerRank({ id: groupToDelete.Id }).unwrap();
      toast.success(res?.message ?? "Xóa hạng thành công");
    } catch (err: any) {
      toast.error(err?.data?.message || "Lỗi khi xóa");
      console.error("Lỗi khi xóa:", err);
    } finally {
      setIsDeleteDialogOpen(false);
      setGroupToDelete(null);
    }
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };

  const handleSuccess = () => {
    setIsModalOpen(false);
    refetch();
  };

  const columns = createColumns(1, 10, handleEdit, handleAskDelete);
  const totalCustomers = response?.total ?? 0;

  return (
    <>
      <CustomerRankListingContent
        customers={response?.data ?? []}
        totalCustomers={totalCustomers}
        columns={columns}
        onAdd={handleAdd}
      />

      <CustomerRankFormModal
        isOpen={isModalOpen}
        onClose={handleClose}
        onSuccess={handleSuccess}
        initialData={editingData!}
        existing={response?.data ?? []}
      />

      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Xác nhận xóa"
        description={
          groupToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa hạng{" "}
              <span className="font-bold">{groupToDelete.Title}</span>? Hành
              động này không thể hoàn tác.
            </>
          ) : undefined
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteDialogOpen(false)}
        confirmLabel="Xóa"
        cancelLabel="Hủy"
      />
    </>
  );
}
