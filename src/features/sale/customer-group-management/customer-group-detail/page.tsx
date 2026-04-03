"use client";

import { useParams } from "next/navigation";
import { useMemo, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { setDisplayAsById } from "@/store/slices/customerGroupSlice";
import { IconUser } from "@tabler/icons-react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { useGetCustomerGroupDetailQuery } from "@/store/features/customer/customerApi";
import { skipToken } from "@reduxjs/toolkit/query";
import { CustomerGroupDetailTable } from "./customer-group-detail-table";
import { createCustomerGroupDetailColumns } from "./customer-group-detail-table/column";

export default function CustomerGroupDetailPage() {
  const params = useParams();
  const dispatch = useDispatch();
  const id = (params?.id as string) || "";
  const [pageNum, setPageNum] = useQueryState(
    "pageNum",
    parseAsInteger.withDefault(1)
  );
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const [search] = useQueryState("name", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));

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

  const { data, isLoading } = useGetCustomerGroupDetailQuery(
    id
      ? {
          code: id,
          pageNum,
          pageSize,
          search: search || undefined,
          searchBy: searchBy || undefined,
          sort: sortBy ? `${sortBy}:${sortDirection}` : undefined,
        }
      : skipToken
  );

  const displayAsFromQuery = data?.displayAs || "";

  useEffect(() => {
    if (id && displayAsFromQuery) {
      dispatch(setDisplayAsById({ id, name: displayAsFromQuery }));
    }
  }, [displayAsFromQuery, dispatch, id]);

  const columns = useMemo(
    () => createCustomerGroupDetailColumns(pageNum, pageSize),
    [pageNum, pageSize]
  );

  const handlePaginationChange = (updater: any) => {
    if (typeof updater === "function") {
      const newPagination = updater({ pageIndex: pageNum - 1, pageSize });
      setPageNum(newPagination.pageIndex + 1);
      setPageSize(newPagination.pageSize);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3" />
        <span className="text-muted-foreground">Đang tải dữ liệu...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <IconUser className="h-8 w-8" />
        <h1 className="text-xl font-bold">
          Danh sách khách hàng thuộc nhóm &ldquo;{displayAsFromQuery || id}
          &rdquo;
        </h1>
      </div>

      <CustomerGroupDetailTable
        data={data?.data || []}
        totalItems={data?.total || 0}
        columns={columns}
        pageNum={pageNum}
        pageSize={pageSize}
        onPaginationChange={handlePaginationChange}
      />
    </div>
  );
}
