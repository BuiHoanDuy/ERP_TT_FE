"use client";

import { UserDeviceListingContent } from "./user-device-listing-content";
import { createColumns } from "../user-device-table/columns";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import { useGetUserDevicesQuery } from "@/store/features/device/deviceApi";
import { UserDeviceSearchRequest } from "@/types/user-device";
import React, { useMemo, useCallback, useState } from "react";
import { UserDeviceStats } from "@/types/user-device";
import { AlertModal } from "@/components/modal/alert-modal";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "next/navigation";

export default function UserDeviceListingPage() {
  // Get URL query parameters for pagination and filtering
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [email] = useQueryState("Email", parseAsString.withDefault(""));
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDeviceStats | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const handleManage = (user: UserDeviceStats) => {
    // TODO: Điều hướng đến trang quản lý thiết bị người dùng
    router.push(
      `/system/user-management/user-device-management/user-device/${user.UserName}`
    );
  };

  // Memoize the columns to prevent recreation on every render
  const columns = useMemo(
    () => createColumns(pageNum, pageSize, handleManage),
    [handleManage]
  );

  // Memoize the parseSort function to prevent recreation on every render
  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "DisplayName", sortDirection: "asc" };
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

  const processStatus = useCallback((statusParam: string | null) => {
    if (!statusParam) return undefined;
    return statusParam;
  }, []);

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );
  const finalStatus = useMemo(
    () => processStatus(status),
    [processStatus, status]
  );

  const filters: UserDeviceSearchRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: email || undefined,
      sortBy,
      sortDirection,
      status: finalStatus,
      email: email || undefined,
    }),
    [pageNum, pageSize, search, sortBy, sortDirection, finalStatus, email]
  );

  const {
    data: userDevicesResponse,
    refetch: refetchUserDevices,
    isLoading,
    error,
  } = useGetUserDevicesQuery(filters);

  const handleDelete = () => {
    if (selectedUser) {
      setIsDeleting(true);
      // TODO: Implement delete functionality
      setTimeout(() => {
        toast.success("Xóa người dùng thành công");
        setIsDeleteModalOpen(false);
        setSelectedUser(null);
        setIsDeleting(false);
        refetchUserDevices();
      }, 1000);
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-2">
          <Spinner />
          <span>Đang tải dữ liệu...</span>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-2">Có lỗi xảy ra khi tải dữ liệu</p>
          <button
            onClick={() => refetchUserDevices()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <UserDeviceListingContent
        userDevices={userDevicesResponse?.data || []}
        totalUserDevices={userDevicesResponse?.total || 0}
        columns={columns}
      />

      <AlertModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedUser(null);
        }}
        onConfirm={handleDelete}
        loading={isDeleting}
        title="Xóa người dùng"
        description="Bạn có chắc chắn muốn xóa người dùng này không?"
      />
    </div>
  );
}
