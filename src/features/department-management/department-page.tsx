"use client";

import { useState, useMemo, useEffect } from "react";
import { DepartmentTree } from "./department-table/department-tree";
import { AlertModal } from "@/components/modal/alert-modal";
import {
  useGetAllDepartmentsTreeQuery,
  useDeleteDepartmentMutation,
} from "@/store/features/department/departmentApi";
import { buildDepartmentTree } from "@/utils/department-tree";
import { DepartmentTreeNode } from "@/types/department-api";
import { toast } from "sonner";
import { CreateDepartmentModal } from "./components/modals/create-department-modal";
import { UpdateDepartmentModal } from "./components/modals/update-department-modal";

export function DepartmentPageClient() {
  const {
    data: apiResponse,
    isLoading,
    error,
    refetch,
  } = useGetAllDepartmentsTreeQuery();
  const [deleteDepartment, { isLoading: isDeleting }] =
    useDeleteDepartmentMutation();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedParent, setSelectedParent] = useState<
    DepartmentTreeNode | undefined
  >();
  const [selectedDepartment, setSelectedDepartment] = useState<
    DepartmentTreeNode | undefined
  >();
  const [departmentToDelete, setDepartmentToDelete] = useState<
    DepartmentTreeNode | undefined
  >();

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined")
      return;

    const el = document.querySelector("main");
    if (el) {
      el.classList.add("overflow-hidden");
    }
    return () => {
      if (el) {
        el.classList.remove("hidden");
      }
    };
  }, []);

  const departments = useMemo(() => {
    if (!apiResponse?.succeeded || !apiResponse.data) {
      return [];
    }
    return buildDepartmentTree(apiResponse.data);
  }, [apiResponse]);

  const handleAdd = (parent?: DepartmentTreeNode) => {
    if (parent && parent.Status === "INA") {
      toast.error("Không thể thêm phòng ban con vào phòng ban không hoạt động");
      return;
    }

    setSelectedParent(parent);
    setShowCreateModal(true);
  };

  const handleEdit = (department: DepartmentTreeNode) => {
    setSelectedDepartment(department);
    setShowUpdateModal(true);
  };

  const handleDelete = (department: DepartmentTreeNode) => {
    setDepartmentToDelete(department);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!departmentToDelete) return;

    try {
      const result = await deleteDepartment(departmentToDelete.Id).unwrap();

      if (result.succeeded) {
        toast.success("Xóa phòng ban thành công");
        refetch();
        setShowDeleteModal(false);
        setDepartmentToDelete(undefined);
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi xóa phòng ban");
      }
    } catch (error: any) {
      toast(error.data.errors);
      if (error.status === 404) {
        toast.error("Không tìm thấy phòng ban cần xóa");
      } else {
        toast.error("Có lỗi xảy ra khi xóa phòng ban");
      }
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setDepartmentToDelete(undefined);
  };

  const handleFormSuccess = () => {
    refetch();
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setSelectedParent(undefined);
  };

  const handleCloseUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedDepartment(undefined);
  };

  if (error) {
    toast.error("Lỗi khi tải dữ liệu phòng ban");
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border overflow-hidden">
        <DepartmentTree
          departments={departments}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isLoading={isLoading}
        />
      </div>

      <CreateDepartmentModal
        isOpen={showCreateModal}
        onClose={handleCloseCreateModal}
        onSuccess={handleFormSuccess}
        parentDepartment={
          selectedParent
            ? {
                id: selectedParent.Id,
                code: selectedParent.Code,
                name: selectedParent.Name,
                parentId: selectedParent.ParentId,
                level: selectedParent.Level,
                status: selectedParent.Status,
                location: "",
                description: "",
                leaderId: "",
                departmentType: "",
              }
            : undefined
        }
      />

      <UpdateDepartmentModal
        isOpen={showUpdateModal}
        onClose={handleCloseUpdateModal}
        onSuccess={handleFormSuccess}
        departmentId={selectedDepartment?.Id}
      />

      <AlertModal
        title="Xác nhận xóa phòng ban"
        description={`Bạn có chắc chắn muốn xóa phòng ban "${departmentToDelete?.Name}"? Hành động này không thể hoàn tác.`}
        isOpen={showDeleteModal}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
      />
    </div>
  );
}
