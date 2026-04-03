"use client";

import { LoginHistoryListingContent } from "./login-history-listing-content";
import { createColumns } from "./login-history-tables/columns";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import { useGetAllDevicesLoginQuery } from "@/store/features/userSession/userSessionApi";
import { UserDeviceSearchRequest } from "@/types/user-device";
import React, { useMemo, useCallback } from "react";
import { Spinner } from "@/components/ui/spinner";

export default function LoginHistoryListingPage() {
  // Get URL query parameters for pagination and filtering
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [statusQuery] = useQueryState("Status", parseAsString.withDefault(""));
  const [deviceType] = useQueryState(
    "DeviceType",
    parseAsString.withDefault("")
  );
  const [appName] = useQueryState("appName", parseAsString.withDefault(""));

  // Memoize the parseSort function to prevent recreation on every render
  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      const columnMap: Record<string, string> = {
        deviceType: "DeviceType",
        appName: "AppName",
        lastAccessedOn: "LastAccessedOn",
        ipAddress: "IpAddress",
        status: "Status",
      };

      if (!sortParam) {
        return { sortBy: "LastAccessedOn", sortDirection: "asc" };
      }

      try {
        let sortArray: { id: string; desc: boolean }[] = [];

        if (Array.isArray(sortParam)) {
          sortArray = sortParam;
        } else if (typeof sortParam === "string") {
          sortArray = JSON.parse(sortParam);
        }

        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "", sortDirection: "asc" };
        }

        const { id, desc } = sortArray[0];
        const mappedId = columnMap[id] || id;

        return {
          sortBy: mappedId,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "", sortDirection: "asc" };
      }
    },
    []
  );

  const { sortBy, sortDirection } = parseSort(sort);
  const status = Array.isArray(statusQuery)
    ? statusQuery[0]?.trim() || undefined
    : statusQuery?.trim() || undefined;
  const trimmedSearch = useMemo(() => {
    if (search?.trim()) return search.trim();
    if (appName?.trim()) return appName.trim();
    if (deviceType?.trim()) return deviceType.trim();
    return undefined;
  }, [search, appName, deviceType]);

  const filters: UserDeviceSearchRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: trimmedSearch,
      sortBy,
      sortDirection,
      status,
    }),
    [pageNum, pageSize, trimmedSearch, sortBy, sortDirection, status]
  );

  const {
    data: userDevicesResponse,
    refetch: refetchUserDevices,
    isLoading,
    error,
  } = useGetAllDevicesLoginQuery(filters, {
    refetchOnMountOrArgChange: true,
  });

  const columns = useMemo(
    () => createColumns(pageNum, pageSize, refetchUserDevices),
    [pageNum, pageSize, refetchUserDevices]
  );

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
      <LoginHistoryListingContent
        historyDevices={userDevicesResponse?.data || []}
        totalUserDevices={userDevicesResponse?.total || 0}
        columns={columns}
      />
    </div>
  );
}
