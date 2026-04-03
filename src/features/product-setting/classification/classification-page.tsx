"use client";

import { useState } from "react";

import { AlertModal } from "@/components/modal/alert-modal";
import {
  useGetStatusCodeQuery,
  useGetProductTypeQuery,
  useAddCodeMutation,
  useUpdateCodeMutation,
  useDeleteCodeMutation,
} from "@/store/features/code/codeApi";
import { toast } from "sonner";
import { ClassificationListingContent } from "./classification-listing-content";
import { ClassificationModal } from "./classification-modal";
import { CreateCodeBody } from "@/types/code";

type ClassificationFormValues = {
  Code: string;
  Value: string;
  Description?: string;
  Sequence?: number;
};

export function ClassificationPageClient() {
  const { data, isError, refetch } = useGetProductTypeQuery();
  const { data: statusCode } = useGetStatusCodeQuery();

  const [addCode] = useAddCodeMutation();
  const [updateCode] = useUpdateCodeMutation();
  const [deleteCode, { isLoading: isDeleting }] = useDeleteCodeMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClassification, setSelectedClassification] =
    useState<any>(null);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [classificationToDelete, setClassificationToDelete] =
    useState<any>(null);

  const classifications = data?.data ?? [];

  const handleAddNew = () => {
    setSelectedClassification(null);
    setModalMode("add");
    setIsModalOpen(true);
  };

  const handleEdit = (classification: any) => {
    setSelectedClassification(classification);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleDelete = (classification: any) => {
    setClassificationToDelete(classification);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteCode({ codeId: classificationToDelete.Id }).unwrap();
      toast.success("Xóa phân loại thành công");
      setIsDeleteDialogOpen(false);
      setClassificationToDelete(null);
      refetch(); // Refetch the list
    } catch (error: any) {
      toast.error(error?.data?.message || "Có lỗi xảy ra khi xóa phân loại");
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
    setClassificationToDelete(null);
  };

  const handleModalSubmit = async (values: ClassificationFormValues) => {
    try {
      const codeData: CreateCodeBody = {
        Code: values.Code,
        CodeTypeId: "1000002577", // ProductType code type ID
        Value: values.Value,
        Description: values.Description || "",
        CanDelete: true,
        CanEdit: true,
        DisplayAs: values.Value || "",
        PId: null,
        ValueType: "string",
        Sequence: values.Sequence || null,
        Status: (values as any).Status || "ACT",
      };

      if (modalMode === "add") {
        await addCode({ body: codeData }).unwrap();
        toast.success("Thêm phân loại thành công");
        refetch();
      } else {
        await updateCode({
          codeId: selectedClassification.Id,
          body: codeData,
        }).unwrap();
        toast.success("Cập nhật phân loại thành công");
        refetch();
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại.");
      throw error;
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedClassification(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">QUẢN LÝ PHÂN LOẠI SẢN PHẨM</h2>
          <p className="text-sm text-muted-foreground">
            Hỗ trợ người dùng quản lý phân loại sản phẩm
          </p>
        </div>
      </div>

      {isError ? (
        <div className="text-destructive">Không tải được dữ liệu.</div>
      ) : (
        <ClassificationListingContent
          data={classifications}
          statusCode={statusCode}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAdd={handleAddNew}
        />
      )}

      <ClassificationModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        classification={selectedClassification}
        mode={modalMode}
        onSubmit={handleModalSubmit}
      />

      <AlertModal
        title="Xác nhận xóa phân loại"
        description={
          <>
            Bạn có chắc chắn muốn xóa phân loại{" "}
            <b>{classificationToDelete?.Value}</b> ? Hành động này không thể
            hoàn tác.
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
