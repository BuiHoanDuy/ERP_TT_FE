"use client";
import { createColumns } from "./user-sessions-tables/columns";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import React, { useMemo, useCallback } from "react";
import { useGetSessionsByUserIdQuery } from "@/store/features/userSession/userSessionApi";
import { useParams } from "next/navigation";
import { UserSessionsListingContent } from "./user-sessions-listing-content";

export default function UserSessionsListingPage() {
  const { id: userId } = useParams() as { id: string };
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [sortParam] = useQueryState("sort", parseAsString.withDefault("[]"));

  const columns = useMemo(
    () => createColumns(pageNum, pageSize),
    [pageNum, pageSize]
  );

  const processStatuses = useCallback(() => {
    if (!status) return [];
    return Array.isArray(status) ? status : status.split(",").filter(Boolean);
  }, [status]);

  const { sortBy, sortOrder } = useMemo(() => {
    try {
      let arr;

      if (typeof sortParam === "string") {
        arr = JSON.parse(sortParam);
      } else if (Array.isArray(sortParam)) {
        arr = sortParam;
      } else if (sortParam && typeof sortParam === "object") {
        arr = [sortParam];
      } else {
        arr = [];
      }

      const first = Array.isArray(arr) && arr[0];
      const columnToApiFieldMap: Record<
        string,
        "createdOn" | "status" | "deviceType" | "ipAddress"
      > = {
        CreatedOn: "createdOn",
        DeviceInfo: "deviceType",
        IpAddress: "ipAddress",
        status: "status",
        Browser: "deviceType",
      };

      const apiField = columnToApiFieldMap[first?.id as string] || "createdOn";
      const order: "asc" | "desc" = first?.desc ? "desc" : "asc";

      return { sortBy: apiField, sortOrder: order };
    } catch (error) {
      return { sortBy: "createdOn" as const, sortOrder: "desc" as const };
    }
  }, [sortParam]);

  const statuses = useMemo(() => processStatuses(), [processStatuses]);
  const queryKey = useMemo(() => {
    return `${userId}-${pageNum}-${pageSize}-${status}-${sortParam}`;
  }, [userId, pageNum, pageSize, status, sortParam]);

  const apiParams = useMemo(() => {
    const params = { userId, pageNum, pageSize, statuses, sortBy, sortOrder };
    return params;
  }, [userId, pageNum, pageSize, statuses, sortBy, sortOrder, queryKey]);

  const {
    data: userSessionsResponse,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetSessionsByUserIdQuery(apiParams, {
    refetchOnMountOrArgChange: 1,
    refetchOnReconnect: true,
    refetchOnFocus: true,
  });

  React.useEffect(() => {
    refetch();
  }, [queryKey, refetch]);

  return (
    <div>
      {(isLoading || isFetching) && <div>Đang tải…</div>}
      {error && <div>Có lỗi: {JSON.stringify(error)}</div>}
      <UserSessionsListingContent
        userSessions={userSessionsResponse?.data || []}
        totalUserSessions={userSessionsResponse?.total || 0}
        columns={columns}
      />
    </div>
  );
}
