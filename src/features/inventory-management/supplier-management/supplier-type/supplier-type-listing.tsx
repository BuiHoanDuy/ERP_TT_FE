"use client";

import { useMemo, useState } from "react";
import { SupplierTypeListingContent } from "./supplier-type-listing-content";
import { createColumns } from "./supplier-type-tables/columns";
import { SupplierType } from "@/types/supplier";
import { ColumnDef } from "@tanstack/react-table";
import { SupplierTypeFormModal } from "./modal/supplier-type-form-modal";
import {
  useGetSupplierTypeQuery,
  useDeleteSupplierTypeMutation,
} from "@/store/features/supplier/supplierApi";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";

export function SupplierTypeListingPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<SupplierType | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<SupplierType | null>(null);
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));

  const { sortBy, sortDirection } = useMemo(() => {
    if (!sort)
      return { sortBy: "", sortDirection: "asc" } as {
        sortBy: string;
        sortDirection: "asc" | "desc";
      };
    try {
      const arr = JSON.parse(sort);
      if (Array.isArray(arr) && arr[0]) {
        return {
          sortBy: arr[0].id as string,
          sortDirection: (arr[0].desc ? "desc" : "asc") as "asc" | "desc",
        };
      }
    } catch {}
    return { sortBy: "", sortDirection: "asc" } as {
      sortBy: string;
      sortDirection: "asc" | "desc";
    };
  }, [sort]);

  const { data, refetch } = useGetSupplierTypeQuery({
    pageNum,
    pageSize,
    keyword: search,
    sortBy,
    sortDirection,
  });
  const [deleteSupplierType] = useDeleteSupplierTypeMutation();

  const handleAskDelete = (item: SupplierType) => {
    setRowToDelete(item);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      if (!rowToDelete?.Id) return;
      await deleteSupplierType({ id: rowToDelete.Id }).unwrap();
      toast.success("Xóa loại nhà cung cấp thành công");
      setIsDeleteOpen(false);
      setRowToDelete(null);
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Xóa loại nhà cung cấp thất bại");
    }
  };

  const startIndex = (pageNum - 1) * pageSize + 1;
  const columns: ColumnDef<SupplierType, unknown>[] = createColumns(
    startIndex,
    handleAskDelete,
    (item) => {
      setEditingRow(item);
      setIsModalOpen(true);
    }
  );

  const supplierTypes: SupplierType[] = data?.data || [];
  const totalItems = data?.total || 0;

  return (
    <>
      <SupplierTypeListingContent
        supplierTypes={supplierTypes}
        totalItems={totalItems}
        columns={columns}
        onAdd={() => {
          setEditingRow(null);
          setIsModalOpen(true);
        }}
      />
      <SupplierTypeFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingRow(null);
        }}
        onSuccess={() => {
          setIsModalOpen(false);
          setEditingRow(null);
          refetch();
        }}
        initialData={
          editingRow
            ? {
                Id: editingRow.Id,
                Code: editingRow.Code,
                Title: editingRow.Title,
                Description: editingRow.Description,
              }
            : undefined
        }
      />
      <ConfirmDialog
        open={isDeleteOpen}
        title="Xác nhận xóa"
        description={
          rowToDelete ? (
            <>
              Bạn chắc chắn muốn xóa loại nhà cung cấp
              <strong> {rowToDelete.Title || rowToDelete.Code}</strong>?
            </>
          ) : undefined
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteOpen(false)}
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        className="bg-red-600 hover:bg-red-600/80 hover:cursor-pointer"
      />
    </>
  );
}
