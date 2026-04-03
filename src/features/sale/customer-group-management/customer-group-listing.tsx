"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { extractErrorMessage } from "@/utils/error";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { CustomerGroup } from "@/types/customer";
import {
  useCreateCustomerGroupMutation,
  useDeleteCustomerGroupMutation,
  useGetAllCustomerGroupQuery,
  useUpdateCustomerGroupMutation,
} from "@/store/features/customer/customerApi";
import { createCustomerGroupColumns } from "./customer-group-table/column";
import { CustomerGroupListingContent } from "./customer-group-listing-content";
import { toast } from "sonner";
import { FullScreenLoading } from "@/components/ui/loading";
import {
  CustomerGroupFormModal,
  CustomerGroupFormValues,
} from "./components/customer-group-form";

export default function CustomerGroupListingPage() {
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("code", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerGroup | undefined>(undefined);

  const [
    createCustomerGroup,
    {
      isLoading: isCreating,
      data: createData,
      isSuccess: isCreated,
      error: createError,
    },
  ] = useCreateCustomerGroupMutation();
  const [
    updateCustomerGroup,
    {
      isLoading: isUpdating,
      data: updateData,
      isSuccess: isUpdated,
      error: updateError,
    },
  ] = useUpdateCustomerGroupMutation();
  const [deleteCustomerGroup, { isSuccess: isDeleted, error: deleteError }] =
    useDeleteCustomerGroupMutation();

  const handleCreate = async (data: CustomerGroupFormValues) => {
    await createCustomerGroup(data);
  };

  const handleEdit = (group: CustomerGroup) => setEditing(group);
  const handleDelete = async (group: CustomerGroup) => {
    const groupId = group.id || group.code;
    if (!groupId) {
      toast.error("Không tìm thấy ID nhóm khách hàng");
      return;
    }
    await deleteCustomerGroup(groupId);
  };

  const columns = useMemo(
    () =>
      createCustomerGroupColumns(pageNum, pageSize, handleEdit, handleDelete),
    [pageNum, pageSize, handleEdit, handleDelete]
  );

  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "CreatedOn", sortDirection: "desc" };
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
        return { sortBy: id, sortDirection: desc ? "desc" : "asc" };
      } catch {
        return { sortBy: "", sortDirection: "asc" };
      }
    },
    []
  );

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  const { data: groupsResponse, isLoading } = useGetAllCustomerGroupQuery({
    pageNum,
    pageSize,
    search: search || undefined,
    searchBy: searchBy || undefined,
    sortBy,
    sortDirection,
    status: status || undefined,
  });

  useEffect(() => {
    if (isCreated && createData?.succeeded) {
      setIsCreateModalOpen(false);
      toast.success("Thêm nhóm khách hàng thành công");
    }
  }, [isCreated, createData]);
  useEffect(() => {
    if (createError) {
      toast.error(extractErrorMessage(createError));
    }
  }, [createError]);
  useEffect(() => {
    if (isUpdated && updateData?.succeeded) {
      setEditing(undefined);
      toast.success("Cập nhật nhóm khách hàng thành công");
    }
  }, [isUpdated, updateData]);
  useEffect(() => {
    if (updateError) {
      toast.error(extractErrorMessage(updateError));
    }
  }, [updateError]);
  useEffect(() => {
    if (isDeleted) {
      toast.success("Xóa nhóm khách hàng thành công");
    }
  }, [isDeleted]);
  useEffect(() => {
    if (deleteError) {
      toast.error(extractErrorMessage(deleteError));
    }
  }, [deleteError]);

  if (isLoading) {
    return <FullScreenLoading />;
  }

  return (
    <div className="space-y-4">
      <CustomerGroupListingContent
        groups={groupsResponse?.data || []}
        totalItems={groupsResponse?.total || 0}
        columns={columns}
        onAdd={() => setIsCreateModalOpen(true)}
      />

      <CustomerGroupFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreate}
        title="Thêm nhóm khách hàng"
        isLoading={isCreating}
        isUpdate={false}
      />
      <CustomerGroupFormModal
        isOpen={!!editing}
        onClose={() => setEditing(undefined)}
        onSubmit={(data: CustomerGroupFormValues) => {
          const groupId = editing?.id || editing?.code;
          if (!groupId) {
            toast.error("Không tìm thấy ID nhóm khách hàng");
            return;
          }
          updateCustomerGroup({ id: groupId, data });
        }}
        title="Cập nhật nhóm khách hàng"
        isLoading={isUpdating}
        isUpdate
        initialData={editing}
      />
    </div>
  );
}
