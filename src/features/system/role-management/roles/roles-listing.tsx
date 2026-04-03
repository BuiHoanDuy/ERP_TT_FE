"use client";
import { createColumns } from "./roles-tables/columns";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import { GetRolesRequest } from "@/types/role";
import React, { useMemo, useCallback, useState, useEffect } from "react";
import { Role } from "@/types/role";
import { AlertModal } from "@/components/modal/alert-modal";
import { toast } from "sonner";
import { RolesListingContent } from "./roles-listing-content";
import {
  useDeleteRoleMutation,
  useGetRolesQuery,
} from "@/store/features/roles/roleApi";
import { RoleFormModal } from "@/components/modal/role-modal";

export default function RolesListingPage() {
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [email] = useQueryState("Email", parseAsString.withDefault(""));
  const [description] = useQueryState(
    "Description",
    parseAsString.withDefault("")
  );

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const handleDelete = () => {
    if (selectedRole) {
      deleteRole(selectedRole.id);
    }
  };

  const openModal =
    (setter: React.Dispatch<React.SetStateAction<boolean>>) => (role: Role) => {
      setSelectedRole(role);
      setter(true);
    };

  const handleEdit = openModal(setIsUpdateModalOpen);
  const handleDeleteClick = openModal(setIsDeleteModalOpen);
  const columns = useMemo(
    () => createColumns(pageNum, pageSize, handleEdit, handleDeleteClick),
    [pageNum, pageSize, handleEdit, handleDeleteClick]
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
          return { sortBy: "CreatedOn", sortDirection: "asc" };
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
    let finalSearch = search?.trim() || undefined;

    if (email?.trim()) {
      finalSearch = email.trim();
    } else if (description?.trim()) {
      finalSearch = description.trim();
    }

    return { search: finalSearch };
  }, [search, email, description]);

  const processStatus = useCallback((statusParam: string | null) => {
    if (!statusParam) return undefined;
    return statusParam;
  }, []);

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );
  const { search: finalSearch } = useMemo(
    () => processSearchParams(),
    [processSearchParams]
  );
  const finalStatus = useMemo(
    () => processStatus(status),
    [processStatus, status]
  );

  const filters: GetRolesRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: finalSearch,
      sortBy,
      sortDirection,
      status: finalStatus,
    }),
    [pageNum, pageSize, finalSearch, sortBy, sortDirection, finalStatus]
  );
  const { data: rolesResponse, refetch: refetchRoles } =
    useGetRolesQuery(filters);

  const [deleteRole, { isLoading: isDeleting, isSuccess, error }] =
    useDeleteRoleMutation();

  useEffect(() => {
    if (isSuccess) {
      toast.success("Xóa vai trò thành công");
      setIsDeleteModalOpen(false);
      setSelectedRole(null);
    }
    if (error) {
      const errorMessage =
        "data" in error
          ? (error.data as any)?.message || "Xóa vai trò thất bại"
          : "Xóa vai trò thất bại";
      toast.error(errorMessage);
    }
  }, [isSuccess, error]);

  return (
    <div>
      <RolesListingContent
        roles={rolesResponse?.data || []}
        totalRoles={rolesResponse?.total || 0}
        columns={columns}
        onAdd={() => setIsCreateModalOpen(true)}
      />

      <RoleFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={refetchRoles}
      />

      <RoleFormModal
        isOpen={isUpdateModalOpen}
        initialData={selectedRole || undefined}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedRole(null);
        }}
        onSuccess={refetchRoles}
      />

      <AlertModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedRole(null);
        }}
        onConfirm={handleDelete}
        loading={isDeleting}
      />
    </div>
  );
}
