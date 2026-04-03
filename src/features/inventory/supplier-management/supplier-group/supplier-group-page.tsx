"use client";

import { useState } from "react";
import { SupplierGroupListingContent } from "./supplier-group-listing-content";
import { createColumns } from "./supplier-group-table/column";
import {
  useDeleteSupplierGroupMutation,
  useGetSupplierGroupQuery,
} from "@/store/features/supplier/supplierApi";
import { parseAsInteger, useQueryState } from "nuqs";
import { useSearchParams } from "next/navigation";
import { SupplierGroup } from "@/types/supplier";
import { SupplierGroupFormModal } from "./supplier-group-modal/supplier-group-modal";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function SupplierGroupPage() {
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword") || "";

  const { data: response, refetch } = useGetSupplierGroupQuery({
    pageNum,
    pageSize,
    keyword,
  });

  const [deleteSupplierGroup] = useDeleteSupplierGroupMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingData, setEditingData] = useState<SupplierGroup | null>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<SupplierGroup | null>(
    null
  );
  const defaultCodeTypeId = response?.data?.[0]?.CodeTypeId;

  const handleAdd = () => {
    setEditingData(null);
    setIsModalOpen(true);
  };

  const handleEdit = (group: SupplierGroup) => {
    setEditingData(group);
    setIsModalOpen(true);
  };

  const handleAskDelete = (group: SupplierGroup) => {
    setGroupToDelete(group);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!groupToDelete) return;

    try {
      const res = await deleteSupplierGroup({ id: groupToDelete.Id }).unwrap();
      toast.success(res?.message ?? "Xóa nhóm thành công");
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
  const totalSuppliers = response?.total ?? 0;

  return (
    <>
      <SupplierGroupListingContent
        suppliers={response?.data ?? []}
        totalSuppliers={totalSuppliers}
        columns={columns}
        onAdd={handleAdd}
      />

      <SupplierGroupFormModal
        isOpen={isModalOpen}
        onClose={handleClose}
        onSuccess={handleSuccess}
        initialData={editingData!}
        codeTypeId={defaultCodeTypeId!}
      />

      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Xác nhận xóa"
        description={
          groupToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa nhóm{" "}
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
