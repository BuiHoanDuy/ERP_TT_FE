"use client";

import {
  useDeleteSupplierMutation,
  useGetSupplierAllQuery,
} from "@/store/features/supplier/supplierApi";
import { useGetSupplierGroupQuery } from "@/store/features/supplier/supplierApi";
import { SupplierListingContent } from "./supplier-listing-content";
import { createColumns } from "./supplier-table/column";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import React, { useCallback, useMemo, useState } from "react";
import { UserSearchRequest } from "@/types/request";
import { toast } from "sonner";
import { Supplier } from "@/types/supplier";
import { Code } from "@/types/code";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SupplierForm } from "./supplier-form";
import { SupplierDetail } from "./supplier-detail";

export function SupplierPage() {
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("Status", parseAsString.withDefault(""));
  const [name] = useQueryState("Name", parseAsString.withDefault(""));
  const [supplierGroup] = useQueryState(
    "supplierGroup",
    parseAsString.withDefault("")
  );
  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "Id", sortDirection: "desc" };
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

  const processSearchParams = useCallback(() => {
    let finalSearch = search || undefined;
    let finalSearchBy = searchBy || undefined;
    if (name) {
      finalSearch = name;
      finalSearchBy = "Name";
    }
    return { search: finalSearch, searchBy: finalSearchBy };
  }, [search, searchBy, name]);

  const processStatus = useCallback((statusParam: string | null) => {
    if (!statusParam) return undefined;
    return statusParam;
  }, []);

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  const { search: finalSearch, searchBy: finalSearchBy } = useMemo(
    () => processSearchParams(),
    [processSearchParams]
  );

  const finalStatus = useMemo(
    () => processStatus(status),
    [processStatus, status]
  );

  const [viewMode, setViewMode] = useState<"list" | "add" | "edit" | "detail">(
    "list"
  );
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null
  );

  const [deleteSupplier] = useDeleteSupplierMutation();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(
    null
  );

  const handleAddSupplier = () => {
    setViewMode("add");
    setSelectedSupplier(null);
  };

  const handleEditSupplier = (data: Supplier) => {
    setSelectedSupplier(data);
    setViewMode("edit");
  };

  const handleViewSupplier = (data: Supplier) => {
    setSelectedSupplier(data);
    setViewMode("detail");
  };

  const handleBackToList = () => {
    setViewMode("list");
    setSelectedSupplier(null);
  };

  const handleDeleteConfirm = async () => {
    try {
      if (supplierToDelete?.Id) {
        const response = await deleteSupplier({
          id: supplierToDelete.Id,
        }).unwrap();
        toast.success(response.message);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Có lỗi khi xóa mã");
    } finally {
      setIsDeleteDialogOpen(false);
      setSupplierToDelete(null);
    }
  };

  const filters: UserSearchRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: finalSearch,
      searchBy: finalSearchBy,
      sortBy,
      sortDirection,
      status: finalStatus,
      supplierGroup: supplierGroup || undefined,
    }),
    [
      pageNum,
      pageSize,
      finalStatus,
      finalSearch,
      finalSearchBy,
      sortBy,
      sortDirection,
      supplierGroup,
    ]
  );

  const { data: supplierResponse } = useGetSupplierAllQuery(filters);
  const { data: supplierGroups, isLoading: groupsLoading } =
    useGetSupplierGroupQuery({});

  const columns = useMemo(() => {
    if (!supplierGroups?.data) return [];
    const supplierGroupsMapped: Code[] = supplierGroups.data.map((group) => ({
      Id: group.Id,
      Name: group.Description || group.Title || "",
      Code: group.Code,
      Value: group.Code,
      Description: group.Description || "",
      DisplayAs: group.Description || group.Title || "",
    }));
    return createColumns(
      pageNum,
      pageSize,
      supplierGroupsMapped,
      handleEditSupplier,
      (data: Supplier) => {
        setSupplierToDelete(data);
        setIsDeleteDialogOpen(true);
      },
      handleViewSupplier
    );
  }, [
    pageNum,
    pageSize,
    supplierGroups?.data,
    handleEditSupplier,
    handleViewSupplier,
  ]);

  if (groupsLoading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Chưa có dữ liệu trạng thái để hiển thị người dùng.
      </div>
    );
  }

  return (
    <div>
      {viewMode === "list" ? (
        <SupplierListingContent
          suppliers={supplierResponse?.data || []}
          totalSuppliers={supplierResponse?.total || 0}
          columns={columns}
          onAdd={handleAddSupplier}
        />
      ) : viewMode === "detail" ? (
        <SupplierDetail
          supplier={selectedSupplier!}
          onBack={handleBackToList}
        />
      ) : (
        <SupplierForm
          mode={viewMode as "add" | "edit"}
          supplier={selectedSupplier!}
          onSuccess={handleBackToList}
          onCancel={handleBackToList}
        />
      )}
      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Xác nhận xóa"
        description={
          supplierToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa nhà cung cấp{" "}
              <strong>{supplierToDelete.Name}</strong>? Hành động này không thể
              hoàn tác.
            </>
          ) : undefined
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteDialogOpen(false)}
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        className="bg-red-600 hover:bg-red-600/80 hover:cursor-pointer"
      />
    </div>
  );
}
