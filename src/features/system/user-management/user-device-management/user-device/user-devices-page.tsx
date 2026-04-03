"use client";

import { useParams } from "next/navigation";
import { UserDevicesListingContent } from "./user-devices-listing-content";
import { createColumns } from "./table/columns";

import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import {
  useGetUserDevicesByUsernameQuery,
  useRevokeDeviceByAdminMutation,
} from "@/store/features/device/deviceApi";
import React, { useMemo, useCallback } from "react";
import { Device } from "@/types/device";
import { toast } from "sonner";
import { getCookie } from "@/lib/utils";

export default function UserDevicePage() {
  const params = useParams();
  const username = params.username as string;

  // Get URL query parameters for pagination and filtering
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [deviceType] = useQueryState(
    "deviceType",
    parseAsString.withDefault("")
  );
  const [appName] = useQueryState("appName", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const deviceId = getCookie("deviceId");

  const [revokeDeviceByAdmin] = useRevokeDeviceByAdminMutation();

  const handleRevoke = async (device: Device) => {
    try {
      if (deviceId === device.deviceId) {
        toast.error("Không thể thu hồi thiết bị hiện tại");
        return;
      }
      await revokeDeviceByAdmin({
        userId: device.userId,
        deviceId: device.deviceId,
      }).unwrap();
      toast.success("Thu hồi thiết bị thành công");
      refetch();
    } catch (error: any) {
      const errorMessage =
        error.data?.message ||
        error.error ||
        "Có lỗi xảy ra khi thu hồi thiết bị";
      toast.error(errorMessage);
      console.error("Revoke device error:", error);
    }
  };

  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "createdOn", sortDirection: "desc" };
      }
      try {
        let sortArray: { id: string; desc: boolean }[];
        if (Array.isArray(sortParam)) {
          sortArray = sortParam;
        } else if (typeof sortParam === "string") {
          sortArray = JSON.parse(sortParam);
        } else {
          return { sortBy: "createdOn", sortDirection: "desc" };
        }
        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "createdOn", sortDirection: "desc" };
        }
        const { id, desc } = sortArray[0];
        return {
          sortBy: id,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "createdOn", sortDirection: "desc" };
      }
    },
    []
  );

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  const columns = useMemo(() => createColumns(handleRevoke), [handleRevoke]);

  // Memoize the filters object to prevent recreation on every render
  const filters = useMemo(
    () => ({
      username,
      pageNum: pageNum || 1,
      pageSize: pageSize || 10,
      search: search || undefined,
      status: status || undefined,
      deviceType: deviceType || undefined,
      appName: appName || undefined,
      sortBy,
      sortDirection,
    }),
    [
      username,
      pageNum,
      pageSize,
      search,
      status,
      deviceType,
      appName,
      sortBy,
      sortDirection,
    ]
  );

  const { data: devicesResponse, refetch } = useGetUserDevicesByUsernameQuery(
    filters,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          Danh sách thiết bị của người dùng
        </h1>
      </div>
      <UserDevicesListingContent
        devices={devicesResponse?.data || []}
        totalDevices={devicesResponse?.total || 0}
        columns={columns}
      />
    </div>
  );
}
