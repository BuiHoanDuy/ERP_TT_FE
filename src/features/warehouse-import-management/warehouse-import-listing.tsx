"use client";

import React, { useMemo, useCallback } from "react";
import { createColumns } from "./warehouse-import-tables/columns";
import { WarehouseImportListingContent } from "./warehouse-import-listing-content";

import {
  useQueryState,
  parseAsInteger,
  parseAsString,
  parseAsArrayOf,
} from "nuqs";

import { useGetWarehouseImportsQuery } from "@/store/features/warehouse-import/warehouseImportApi";
import { WarehouseImportSearchRequest } from "@/types/warehouse-import";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { useGetActiveSuppliersQuery } from "@/store/features/supplier/supplierApi";
import { useGetAllActiveEmployeesQuery } from "@/store/features/employees/employeeApi";

export default function WarehouseImportListingPage() {
  const router = useRouter();

  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [paymentStatus] = useQueryState(
    "paymentStatus",
    parseAsArrayOf(parseAsString).withDefault([])
  );
  const [voucherStatus] = useQueryState(
    "status",
    parseAsArrayOf(parseAsString).withDefault([])
  );
  const [supplierId] = useQueryState(
    "supplierId",
    parseAsArrayOf(parseAsString).withDefault([])
  );
  const [employeeId] = useQueryState(
    "employeeId",
    parseAsArrayOf(parseAsString).withDefault([])
  );
  const [dateFrom, setDateFrom] = useQueryState(
    "dateFrom",
    parseAsString.withDefault("")
  );
  const [dateTo, setDateTo] = useQueryState(
    "dateTo",
    parseAsString.withDefault("")
  );

  const { data: suppliersResponse } = useGetActiveSuppliersQuery();
  const { data: employeesResponse } = useGetAllActiveEmployeesQuery();
  const employees = employeesResponse?.data ?? [];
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

  const filters: WarehouseImportSearchRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: search || undefined,
      sortBy,
      sortDirection,
      paymentStatus: paymentStatus as string[],
      voucherStatus: voucherStatus as string[],
      supplierId: supplierId as string[],
      employeeId: employeeId.length > 0 ? employeeId[0] : undefined,
      dateFrom,
      dateTo,
    }),
    [
      pageNum,
      pageSize,
      search,
      sortBy,
      sortDirection,
      paymentStatus,
      voucherStatus,
      supplierId,
      employeeId,
      dateFrom,
      dateTo,
    ]
  );

  const { data: warehouseImportsResponse, isFetching } =
    useGetWarehouseImportsQuery(filters);

  const columns = useMemo(
    () => createColumns(pageNum, pageSize, suppliersResponse?.data, employees),
    [pageNum, pageSize, suppliersResponse?.data, employees]
  );

  const onDateRangeChange = (from?: Date, to?: Date) => {
    if (from) setDateFrom(dayjs(from).format("YYYY-MM-DD"));
    else setDateFrom(null);
    if (to) setDateTo(dayjs(to).format("YYYY-MM-DD"));
    else setDateTo(null);
  };

  const onResetFilters = () => {
    setDateFrom(null);
    setDateTo(null);
  };

  return (
    <div className="px-2 py-2 sm:px-2 sm:py-2">
      {isFetching ? (
        <div className="text-center py-10">Đang tải dữ liệu...</div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3 mb-3 items-end">
            <div className="flex flex-col gap-1 min-w-[280px]">
              <label className="text-sm font-medium text-gray-700">
                Chọn thời gian tạo
              </label>
              <DateRangePicker
                from={dateFrom ? new Date(dateFrom) : undefined}
                to={dateTo ? new Date(dateTo) : undefined}
                onFromChange={() => {}}
                onToChange={() => {}}
                onApply={onDateRangeChange}
                placeholder="Chọn khoảng thời gian tạo"
                className="w-full h-8 leading-none"
              />
            </div>

            <Button
              type="button"
              className="h-9 px-3 rounded-xl border-dashed bg-white hover:bg-gray-200 text-gray-700 font-medium border border-gray-300 transition self-end"
              onClick={onResetFilters}
            >
              Đặt lại bộ lọc
            </Button>
          </div>

          <WarehouseImportListingContent
            imports={warehouseImportsResponse?.data || []}
            totalImports={warehouseImportsResponse?.total || 0}
            columns={columns}
            onAdd={() =>
              router.push(
                "/inventory/warehouse-management/warehouse-import/create"
              )
            }
          />
        </div>
      )}
    </div>
  );
}
