"use client";
import { UsersListingContent } from "./users-listing-content";
import { createColumns } from "./user-tables/columns";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import {
  useCreateUserMutation,
  useGetUsersQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useUnlockUserMutation,
} from "@/store/features/user/userApi";
import { UserSearchRequest } from "@/types/request";
import React, { useMemo, useCallback, useState, useEffect } from "react";
import { UserFormModal } from "./user-form";
import { User, UserFormData } from "@/types/user";
import { AlertModal } from "@/components/modal/alert-modal";
import { toast } from "sonner";
import { UserRoleModal } from "@/components/modal/user-role-modal";
import { useGetRolesQuery } from "@/store/features/roles/roleApi";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
export default function UsersListingPage() {
  // Query params
  const router = useRouter();
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [email] = useQueryState("Email", parseAsString.withDefault(""));
  const [roles] = useQueryState("roleName", parseAsString.withDefault(""));
  const [createdOn] = useQueryState("CreatedOn", parseAsString.withDefault(""));
  const [startDate] = useQueryState("startDate", parseAsString.withDefault(""));
  const [endDate] = useQueryState("endDate", parseAsString.withDefault(""));
  // Roles — must be present before rendering the table
  const {
    data: rolesResponse,
    isLoading: isRolesLoading,
    isError: isRolesError,
    error: rolesError,
  } = useGetRolesQuery({ shouldGetAll: true });
  const { data: userStatus } = useGetCodesbyTypeQuery({ type: "UserStatus" });

  const roleData = rolesResponse?.data ?? [];

  // Mutations
  const [
    createUser,
    {
      isSuccess: isCreated,
      data: createData,
      error: errorCreate,
      isLoading: isCreating,
    },
  ] = useCreateUserMutation();

  const [
    updateUser,
    {
      isSuccess: isUpdated,
      data: updateData,
      error: errorUpdate,
      isLoading: isUpdating,
    },
  ] = useUpdateUserMutation();

  const [
    deleteUser,
    { isLoading: isDeleting, isSuccess: isDeleted, data: deleteData },
  ] = useDeleteUserMutation();

  const [unlockUser, { isSuccess: isUnlocked, data: unlockData }] =
    useUnlockUserMutation();

  // UI state
  const [isEditRoleModalOpen, setIsEditRoleModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Handlers
  const handleCreate = async (userData: UserFormData) => {
    await createUser(userData);
  };

  const handleUpdate = (userData: UserFormData) => {
    if (selectedUser) {
      updateUser({ id: selectedUser.id, data: userData });
    }
  };

  const handleDelete = () => {
    if (selectedUser) {
      deleteUser(selectedUser.id);
    }
  };

  const handleUnlock = async (user: User) => {
    try {
      await unlockUser({ id: user.id }).unwrap();
    } catch (error) {
      toast.error("Đã xảy ra lỗi khi mở khóa tài khoản");
      console.error("Unlock error:", error);
    }
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setIsUpdateModalOpen(true);
  };

  const handleDeleteClick = (user: User) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleEditRole = (user: User) => {
    setSelectedUser(user);
    setIsEditRoleModalOpen(true);
  };

  const handleResetFilters = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    params.delete("startDate");
    params.delete("endDate");
    params.delete("search");
    params.delete("sortBy");
    params.delete("sortDirection");
    params.set("pageNum", "1");
    router.push(`?${params.toString()}`);
  }, [router]);

  // Columns are created ONLY when roles are ready
  const columns = useMemo(() => {
    if (!roleData.length) return []; // prevent premature table render
    return createColumns(
      pageNum,
      pageSize,
      handleEdit,
      handleDeleteClick,
      handleEditRole,
      handleUnlock,
      roleData,
      userStatus
    );
  }, [
    pageNum,
    pageSize,
    handleEdit,
    handleDeleteClick,
    handleEditRole,
    handleUnlock,
    roleData,
  ]);

  // Sorting & filters
  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "CreatedOn", sortDirection: "desc" };
      }
      try {
        let sortArray: { id: string; desc: boolean }[];
        if (Array.isArray(sortParam)) sortArray = sortParam;
        else if (typeof sortParam === "string")
          sortArray = JSON.parse(sortParam);
        else return { sortBy: "", sortDirection: "asc" };

        if (!sortArray?.length) return { sortBy: "", sortDirection: "asc" };
        const { id, desc } = sortArray[0];
        return { sortBy: id, sortDirection: desc ? "desc" : "asc" };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "", sortDirection: "asc" };
      }
    },
    []
  );

  const processSearchParams = useCallback(() => {
    let finalSearch = search || undefined;
    const finalSearchBy = searchBy || undefined;
    if (email) {
      finalSearch = email;
      //   finalSearchBy = "Email";
    }
    return { search: finalSearch, searchBy: finalSearchBy };
  }, [search, searchBy, email]);

  const processStatus = useCallback((statusParam: string | null) => {
    if (!statusParam) return undefined;
    return statusParam;
  }, []);

  const processRoles = useCallback((rolesParam: string | null) => {
    if (!rolesParam) return undefined;
    return rolesParam;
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
  const finalRoles = useMemo(() => processRoles(roles), [processRoles, roles]);
  const filters: UserSearchRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: finalSearch,
      searchBy: finalSearchBy,
      sortBy,
      sortDirection,
      status: finalStatus,
      roles: finalRoles,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      createdOn: createdOn || undefined,
    }),
    [
      pageNum,
      pageSize,
      finalSearch,
      finalSearchBy,
      sortBy,
      sortDirection,
      finalStatus,
      finalRoles,
      startDate,
      endDate,
      createdOn,
    ]
  );

  const handleDateRangeChange = useCallback(
    (from?: Date, to?: Date) => {
      const params = new URLSearchParams(window.location.search);
      if (from) {
        params.set("startDate", dayjs(from).format("YYYY-MM-DD"));
      } else {
        params.delete("startDate");
      }
      if (to) {
        params.set("endDate", dayjs(to).format("YYYY-MM-DD"));
      } else {
        params.delete("endDate");
      }
      params.set("pageNum", "1");
      router.push(`?${params.toString()}`);
    },
    [router]
  );

  const { data: usersResponse, refetch: refetchUsers } =
    useGetUsersQuery(filters);

  useEffect(() => {
    if (isCreated && createData?.succeeded) {
      toast.success("Tạo tài khoản thành công");
      setIsCreateModalOpen(false);
      setSelectedUser(null);
    }
    if (createData && !createData.succeeded) {
      toast.error(createData.message);
    }
  }, [isCreated, createData]);

  useEffect(() => {
    if (isUpdated && updateData?.succeeded) {
      toast.success("Cập nhật tài khoản thành công");
      setIsUpdateModalOpen(false);
      setSelectedUser(null);
    }
    if (updateData && !updateData.succeeded) {
      toast.error(updateData.message || "Cập nhật tài khoản thất bại");
    }
  }, [isUpdated, updateData]);

  useEffect(() => {
    if (isDeleted && deleteData?.succeeded) {
      toast.success("Xóa tài khoản thành công");
      setIsDeleteModalOpen(false);
      setSelectedUser(null);
    }
    if (deleteData && !deleteData.succeeded) {
      toast.error(deleteData.message || "Xóa tài khoản thất bại");
    }
  }, [isDeleted, deleteData]);

  useEffect(() => {
    if (isUnlocked && unlockData?.succeeded) {
      toast.success("Mở khóa tài khoản thành công");
      refetchUsers();
    }
    if (unlockData && !unlockData.succeeded) {
      toast.error(unlockData.message || "Mở khóa tài khoản thất bại");
    }
  }, [isUnlocked, unlockData, refetchUsers]);

  if (isRolesLoading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Đang tải dữ liệu vai trò…
      </div>
    );
  }

  if (isRolesError) {
    console.error("Failed to load roles:", rolesError);
    return (
      <div className="p-6 text-sm text-red-600">
        Không tải được danh sách vai trò. Vui lòng thử lại sau.
      </div>
    );
  }

  if (!roleData.length) {
    // No roles -> nothing to map in columns / role-based actions
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Chưa có dữ liệu vai trò để hiển thị người dùng.
      </div>
    );
  }
  if (!userStatus) {
    return <div>Đang tải...</div>;
  }
  // Now roles are ready → render table
  return (
    <div>
      <UsersListingContent
        users={usersResponse?.data || []}
        totalUsers={usersResponse?.total || 0}
        columns={columns}
        startDate={startDate}
        endDate={endDate}
        onDateRangeChange={handleDateRangeChange}
        onResetFilters={handleResetFilters}
        onAdd={() => setIsCreateModalOpen(true)}
      />

      {/* Create User Modal */}
      <UserFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreate}
        title="Thêm nhân viên"
        apiError={errorCreate}
        isLoading={isCreating}
        isUpdate={false}
      />

      {/* Update User Modal */}
      <UserFormModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedUser(null);
        }}
        onSubmit={handleUpdate}
        initialData={selectedUser || undefined}
        title={
          selectedUser
            ? `Cập nhật nhân viên: ${selectedUser.userName}`
            : "Cập nhật nhân viên"
        }
        apiError={errorUpdate}
        isLoading={isUpdating}
        isUpdate
      />

      {/* Delete Confirmation Modal */}
      <AlertModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedUser(null);
        }}
        onConfirm={handleDelete}
        loading={isDeleting}
      />

      {/* Edit Role Modal */}
      <UserRoleModal
        isOpen={isEditRoleModalOpen}
        onClose={() => {
          setIsEditRoleModalOpen(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
        onRoleUpdated={refetchUsers}
      />
    </div>
  );
}
