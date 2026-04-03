"use client";

import React, { useState, useCallback, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  type ColumnDef,
} from "@tanstack/react-table";
import { DataTable } from "@/components/ui/table/data-table";
import { Badge } from "@/components/ui/badge";
import { Loader2, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import dayjs from "dayjs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import {
  useGetRolesQuery,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} from "@/store/features/roles/roleApi";
import type { Role, RolesTableProps } from "@/types/role";
import { statusCode } from "@/constants/code";
import { getStatusStyle } from "@/utils";
import { AlertModal } from "@/components/modal/alert-modal";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { RoleFormModal } from "@/components/modal/role-modal";

const SORT_FIELD_MAP: Record<string, string> = {
  name: "Name",
  createdBy: "CreatedBy",
  createdAt: "CreatedAt",
  status: "Status",
} as const;

export default function RolesTable({
  filterIsSystemRole = "",
  search = "admin",
}: RolesTableProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sorting, setSorting] = useState<SortingState>([]);

  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deletingRole, setDeletingRole] = useState<Role | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [updateRole] = useUpdateRoleMutation();
  const [deleteRole, { isLoading: deleting }] = useDeleteRoleMutation();

  const router = useRouter();
  const sortBy = sorting[0]?.id;
  const sortDirection = sorting[0]?.desc ? "desc" : "asc";
  const { data, isLoading, isError } = useGetRolesQuery({
    search,
    pageNum: page,
    pageSize,
    sortBy: sortBy ? SORT_FIELD_MAP[sortBy] || sortBy : undefined,
    sortDirection: sortBy ? sortDirection : undefined,
    isSystemRole: filterIsSystemRole !== "all" ? filterIsSystemRole : undefined,
  });

  const roles: Role[] = data?.data || [];
  const total: number = data?.total || 0;

  const handleEditRole = useCallback((role: Role) => {
    setEditingRole(role);
    setIsEditOpen(true);
  }, []);

  const handleDeleteRole = useCallback((role: Role) => {
    setDeletingRole(role);
    setIsDeleteOpen(true);
  }, []);

  const handleManagePermission = useCallback(
    (role: Role) => {
      router.push(`/system/role-management/role-list/${role.id}`);
    },
    [router]
  );

  const handleCloseEditModal = useCallback(() => {
    setIsEditOpen(false);
    setEditingRole(null);
  }, []);

  const handleCloseDeleteModal = useCallback(() => {
    setIsDeleteOpen(false);
    setDeletingRole(null);
  }, []);

  const handleUpdateRole = useCallback(
    async (data: Role) => {
      if (!data?.id) return;

      try {
        await updateRole({ id: data.id, data }).unwrap();
        handleCloseEditModal();
        toast("Cập nhật thành công!");
      } catch (err) {
        toast.error("Cập nhật thất bại!");
      }
    },
    [updateRole, handleCloseEditModal]
  );
  const handleConfirmDelete = useCallback(async () => {
    if (!deletingRole?.id) return;

    if (deletingRole.isSystemRole) {
      toast.error("Không thể xoá vai trò hệ thống!");
      handleCloseDeleteModal();
      return;
    }

    try {
      await deleteRole(deletingRole.id).unwrap();
      handleCloseDeleteModal();
      toast("Xoá thành công!", { description: "Vai trò đã bị xoá." });
    } catch {
      toast.error("Xoá thất bại!", {
        description: "Không thể xoá. Thử lại sau.",
      });
    }
  }, [deletingRole, deleteRole, handleCloseDeleteModal]);

  const columns: ColumnDef<Role>[] = useMemo(
    () => [
      {
        header: "#",
        cell: ({ row }) => row.index + 1 + (page - 1) * pageSize,
        meta: {
          label: "STT",
          variant: "text",
          icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
        },
      },
      {
        accessorKey: "name",
        header: "TÊN VAI TRÒ",
        cell: ({ row }) => (
          <span className="text-gray-900">{row.original.name}</span>
        ),
      },
      {
        accessorKey: "description",
        header: "MÔ TẢ",
        enableSorting: false,
        cell: ({ row }) => (
          <span
            className="text-gray-600 truncate max-w-[400px] block"
            title={row.original.description}
          >
            {row.original.description
              ? row.original.description.length > 80
                ? row.original.description.slice(0, 80) + "..."
                : row.original.description
              : "—"}
          </span>
        ),
      },
      {
        header: "NGƯỜI DÙNG",
        cell: ({ row }) => (
          <span className="text-gray-600">{row.original.userCount ?? 0}</span>
        ),
      },
      {
        header: "TRẠNG THÁI",
        cell: ({ row }) => {
          const currentStatus = row.original.status;
          const color = getStatusStyle(currentStatus);
          return (
            <div className="flex justify-center">
              <Badge
                variant="outline"
                className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
              >
                {statusCode[currentStatus as keyof typeof statusCode] ||
                  "Không xác định"}
              </Badge>
            </div>
          );
        },
      },
      {
        header: "LOẠI VAI TRÒ",
        accessorKey: "isSystemRole",
        enableSorting: false,
        cell: ({ row }) => (
          <span
            className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold
          ${row.original.isSystemRole ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}
          `}
          >
            {row.original.isSystemRole ? "Hệ thống" : "Thường"}
          </span>
        ),
      },
      {
        header: "NGƯỜI TẠO",
        cell: ({ row }) => (
          <span className="text-gray-600">
            {row.original.createdBy ?? "N/A"}
          </span>
        ),
      },
      {
        header: "NGÀY TẠO",
        cell: ({ row }) => {
          const createdDate = row.original.createdOn;
          const display = dayjs(createdDate).isValid()
            ? dayjs(createdDate).format("DD/MM/YYYY")
            : "N/A";
          return <span className="text-gray-600">{display}</span>;
        },
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end pr-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="p-2 rounded hover:bg-gray-100 transition"
                  aria-label="Hành động"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleEditRole(row.original)}>
                  Sửa
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleManagePermission(row.original)}
                >
                  Quản lý quyền
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDeleteRole(row.original)}
                  className="text-red-500"
                >
                  Xoá
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    [page, pageSize, handleEditRole, handleDeleteRole, handleManagePermission]
  );

  const table = useReactTable({
    data: roles,
    columns,
    state: {
      sorting,
      pagination: {
        pageIndex: page - 1,
        pageSize,
      },
    },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function"
          ? updater({ pageIndex: page - 1, pageSize })
          : updater;
      setPage((next.pageIndex ?? 0) + 1);
      setPageSize(next.pageSize ?? 10);
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualSorting: true,
    manualPagination: true,
    pageCount: Math.ceil(total / pageSize) || 1,
  });

  return (
    <>
      <DataTableToolbar table={table} />
      <div className="relative min-h-[300px]">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 z-10">
            <Loader2 className="animate-spin w-6 h-6 text-gray-400" />
          </div>
        )}

        <DataTable table={table} totalRecords={total} />

        {isError && (
          <div className="text-red-500 text-center py-4">
            Lỗi khi load danh sách vai trò!
          </div>
        )}
      </div>

      <RoleFormModal
        isOpen={isEditOpen}
        onClose={handleCloseEditModal}
        onSuccess={() => handleUpdateRole(editingRole as Role)}
        initialData={editingRole || undefined}
      />
      <AlertModal
        isOpen={isDeleteOpen}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xoá vai trò"
        description={`Bạn có chắc chắn muốn xoá vai trò "${deletingRole?.name}"?`}
        onClose={handleCloseDeleteModal}
        loading={deleting}
      />
    </>
  );
}
