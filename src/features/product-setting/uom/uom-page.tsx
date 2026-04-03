"use client";

import { useState } from "react";
import { UomListingContent } from "@/features/product-setting/uom/uom-listing-content";
import { UomModal } from "@/features/product-setting/uom/uom-modal";
import { AlertModal } from "@/components/modal/alert-modal";
import {
  useGetStatusCodeQuery,
  useGetUOMQuery,
  useAddCodeMutation,
  useUpdateCodeMutation,
  useDeleteCodeMutation,
} from "@/store/features/code/codeApi";
import { useGetByCodeTypeQuery } from "@/store/features/code-type/codeTypeApi";
import { toast } from "sonner";

export function UomPageClient() {
  const { data, isError, refetch } = useGetUOMQuery();
  const { data: statusCode } = useGetStatusCodeQuery();
  const { data: uomCodeType, isLoading: isLoadingCodeType } = useGetByCodeTypeQuery({
    codeType: "UOM"
  });

  const [addCode] = useAddCodeMutation();
  const [updateCode] = useUpdateCodeMutation();
  const [deleteCode, { isLoading: isDeleting }] = useDeleteCodeMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUom, setSelectedUom] = useState<any>(null);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [uomToDelete, setUomToDelete] = useState<any>(null);

  const uoms = data?.data ?? [];

  const handleAddNew = () => {
    setSelectedUom(null);
    setModalMode("add");
    setIsModalOpen(true);
  };

  const handleEdit = (uom: any) => {
    setSelectedUom(uom);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleDelete = (uom: any) => {
    setUomToDelete(uom);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteCode({ codeId: uomToDelete.Id }).unwrap();
      toast.success("Xóa đơn vị thành công");
      setIsDeleteDialogOpen(false);
      setUomToDelete(null);
      refetch(); // Refetch the list
    } catch (error: any) {
      toast.error(error?.data?.message || "Có lỗi xảy ra khi xóa đơn vị");
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
    setUomToDelete(null);
  };

  const handleModalSubmit = async (values: any) => {
    try {
      if (isLoadingCodeType) {
        toast.error("Đang tải thông tin loại mã, vui lòng thử lại sau");
        return;
      }

      const codeData = {
        Code: values.Code,
        CodeTypeId: uomCodeType?.Id || "1000002576", // UOM code type ID from API
        Value: values.Value,
        Description: values.Description || "",
        CanDelete: true,
        CanEdit: true,
        DisplayAs: values.Value,
        PId: null,
        ValueType: "string",
        Sequence: values.Sequence || null,
        Status: values.Status || "ACT",
      };

      if (modalMode === "add") {
        await addCode({ body: codeData }).unwrap();
        toast.success("Thêm đơn vị thành công");
        refetch();
      } else {
        await updateCode({
          codeId: selectedUom.Id,
          body: codeData,
        }).unwrap();
        toast.success("Cập nhật đơn vị thành công");
        refetch();
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại.");
      throw error;
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedUom(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">QUẢN LÝ ĐƠN VỊ SẢN PHẨM</h2>
          <p className="text-sm text-muted-foreground">
            Hỗ trợ người dùng quản lý đơn vị sản phẩm
          </p>
        </div>
        <div />
      </div>

      {isError ? (
        <div className="text-destructive">Không tải được dữ liệu.</div>
      ) : (
        <UomListingContent
          data={uoms}
          statusCode={statusCode}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAdd={handleAddNew}
        />
      )}

      <UomModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        uom={selectedUom}
        mode={modalMode}
        onSubmit={handleModalSubmit}
      />

      <AlertModal
        title="Xác nhận xóa đơn vị"
        description={
          <>
            Bạn có chắc chắn muốn xóa đơn vị <b>{uomToDelete?.Value}</b> ? Hành
            động này không thể hoàn tác.
          </>
        }
        isOpen={isDeleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        loading={isDeleting}
      />
    </div>
  );
}
