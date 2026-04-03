"use client";

import { useEffect, useMemo, useState } from "react";
import { CategoryTree } from "./components/category-tree";
import { CategoryFormModal } from "./components/modals/category-form-modal";
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
} from "@/store/features/category/categoryApi";
import { buildCategoryTree, CategoryTreeNode } from "@/utils/category-tree";
import { toast } from "sonner";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CategoryFormModalValues } from "@/utils/validation";

export function CategoryPageClient() {
  const [filters, setFilters] = useState<{
    startDate?: string;
    endDate?: string;
    status?: string;
  }>({});
  const { data, isLoading, error, refetch } = useGetCategoriesQuery({
    ...filters,
  });
  const [createCategory, { isLoading: isCreating }] =
    useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] =
    useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: isDeleting }] =
    useDeleteCategoryMutation();

  const [showModal, setShowModal] = useState(false);
  const [parent, setParent] = useState<CategoryTreeNode | undefined>();
  const [editing, setEditing] = useState<{
    id: string;
    values: CategoryFormModalValues;
  } | null>(null);

  useEffect(() => {
    if (error) toast.error("Lỗi khi tải ngành hàng");
  }, [error]);

  const categories = useMemo(() => buildCategoryTree(data?.data || []), [data]);

  const handleAdd = (p?: CategoryTreeNode) => {
    setParent(p);
    setEditing(null);
    setShowModal(true);
  };

  const handleEditInline = async (
    c: CategoryTreeNode,
    values: Partial<CategoryTreeNode>
  ) => {
    try {
      await updateCategory({
        id: c.Id,
        body: {
          name: values.Name ?? c.Name,
          categoryCode: values.Code ?? c.Code,
          pid: c.ParentId || "",
          description: values.Description ?? c.Description ?? "",
          note: values.Note ?? c.Note ?? "",
          status: values.Status ?? c.Status,
        },
      }).unwrap();
      toast.success("Cập nhật ngành hàng thành công");
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Cập nhật thất bại");
    }
  };

  const handleDelete = async (c: CategoryTreeNode) => {
    try {
      await deleteCategory({ id: c.Id }).unwrap();
      toast.success("Xóa ngành hàng thành công");
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Xóa thất bại");
    }
  };

  const handleSubmit = async (values: CategoryFormModalValues) => {
    try {
      if (editing) {
        await updateCategory({ id: editing.id, body: { ...values } }).unwrap();
        toast.success("Cập nhật ngành hàng thành công");
      } else {
        await createCategory({
          ...values,
          pid: parent?.Id || values.pid || "",
        }).unwrap();
        toast.success("Tạo ngành hàng thành công");
      }
      setShowModal(false);
      setParent(undefined);
      setEditing(null);
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">QUẢN LÝ NGÀNH HÀNG</h2>
          <p className="text-sm text-muted-foreground">
            Hỗ trợ người dùng quản lý ngành hàng
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DateRangePicker
            from={filters.startDate ? new Date(filters.startDate) : undefined}
            to={filters.endDate ? new Date(filters.endDate) : undefined}
            onFromChange={(d) =>
              setFilters((f) => ({
                ...f,
                startDate: d ? d.toISOString().slice(0, 10) : undefined,
              }))
            }
            onToChange={(d) =>
              setFilters((f) => ({
                ...f,
                endDate: d ? d.toISOString().slice(0, 10) : undefined,
              }))
            }
            placeholder="Ngày tạo"
          />
          <Select
            value={filters.status ?? "__all__"}
            onValueChange={(v) =>
              setFilters((f) => ({
                ...f,
                status: v === "__all__" ? undefined : v,
              }))
            }
          >
            <SelectTrigger className="w-[160px] cursor-pointer">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Tất cả trạng thái</SelectItem>
              <SelectItem value="ACT">Đang hoạt động</SelectItem>
              <SelectItem value="INA">Ngưng hoạt động</SelectItem>
            </SelectContent>
          </Select>
          <Button
            className="cursor-pointer"
            onClick={() => {
              setParent(undefined);
              setEditing(null);
              setShowModal(true);
            }}
          >
            Thêm ngành hàng
          </Button>
        </div>
      </div>

      <div className="rounded-md border overflow-hidden">
        <CategoryTree
          categories={categories}
          onAdd={handleAdd}
          onEdit={handleEditInline}
          onDelete={handleDelete}
          isLoading={isLoading}
          onDataChange={refetch}
        />
      </div>

      <CategoryFormModal
        key={editing ? `edit-${editing.id}` : `add-${parent?.Id || "root"}`}
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setParent(undefined);
          setEditing(null);
        }}
        title={editing ? "Chỉnh sửa ngành hàng" : "Thêm mới ngành hàng"}
        initialValues={
          editing?.values || (parent ? { pid: parent.Id } : { pid: "" })
        }
        lockParent={!!parent}
        onSubmit={async (values) => {
          if (editing) {
            await handleEditInline(
              {
                Id: editing.id,
                Code: editing.values.categoryCode,
                Name: editing.values.name,
                ParentId: editing.values.pid || "",
                Level: 0,
                Status: editing.values.status || "ACT",
              },
              {
                Code: values.categoryCode,
                Name: values.name,
                Description: values.description,
                Note: values.note,
                Status: values.status,
              }
            );
            setShowModal(false);
            setEditing(null);
            refetch();
          } else {
            await handleSubmit(values);
          }
        }}
        isLoading={isCreating || isUpdating || isDeleting}
      />
    </div>
  );
}
