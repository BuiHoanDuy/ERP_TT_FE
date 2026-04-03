"use client";

import { useParams } from "next/navigation";
import { useMemo } from "react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { skipToken } from "@reduxjs/toolkit/query";
import { IconTicket } from "@tabler/icons-react";

import { useGetVoucherHistoryQuery } from "@/store/features/voucher/voucherApi";
import { useVoucherLabel } from "@/hooks/use-voucher-label";
import { VoucherHistoryTable } from "./voucher-history-tables";
import { createVoucherHistoryColumns } from "./voucher-history-tables/columns";

export default function VoucherHistoryPage() {
  const params = useParams();
  const id = (params?.id as string) || "";
  const { label: title } = useVoucherLabel(id);

  const [pageNum, setPageNum] = useQueryState(
    "pageNum",
    parseAsInteger.withDefault(1)
  );
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));

  const { data, isLoading } = useGetVoucherHistoryQuery(
    id ? { id, pageNum, pageSize, search, searchBy } : skipToken
  );

  const columns = useMemo(
    () => createVoucherHistoryColumns(pageNum, pageSize),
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
        <IconTicket className="h-5 w-5" />
        <h1 className="text-xl font-bold">
          LỊCH SỬ SỬ DỤNG VOUCHER &ldquo;{title}&rdquo;
        </h1>
      </div>

      <VoucherHistoryTable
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
