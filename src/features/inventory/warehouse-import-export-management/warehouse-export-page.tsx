"use client";

import { createColumns } from "./warehouse-export-table/column";
import { WarehouseExportListingContent } from "./warehouse-export-listing-content";
import React, { useCallback, useMemo } from "react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { BaseSearchRequest } from "@/types/response";
import { useGetWarehouseExportsQuery } from "@/store/features/warehouse-export/warehouseExportApi";
import { useSearchParams } from "next/navigation";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
import { generateWarehouseOptions } from "./warehouse-export-table/options";

export function WarehouseExportPage() {
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const searchParams = useSearchParams();

  const filterParamExportType = searchParams.get("exportType") ?? "";
  const filterParamWarehouseExportName =
    searchParams.get("warehouseExportName") ?? "";
  const filterParamCreatedOn = searchParams.get("createdOn") ?? "";

  const { data: exportType } = useGetCodesbyTypeQuery({ type: "ExportType" });
  const exportTypeData = exportType?.data ?? [];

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
    const finalSearch = search || undefined;
    const finalSearchBy = searchBy || undefined;
    return { search: finalSearch, searchBy: finalSearchBy };
  }, [search, searchBy]);

  const processStatus = useCallback((statusParam: string | null) => {
    if (!statusParam) return undefined;
    return statusParam;
  }, []);

  const processExportType: string | undefined = useMemo(() => {
    if (!filterParamExportType) return undefined;
    const values = filterParamExportType
      .split(",")
      .map((v) => v.trim())
      .filter((v) => exportType!.data.some((item) => item.Code === v));
    return values.length > 0 ? values.join(",") : undefined;
  }, [filterParamExportType]);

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

  const filters: BaseSearchRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: finalSearch,
      sortBy,
      sortDirection,
      status: finalStatus,
      exportType: processExportType,
      warehouseExportName: filterParamWarehouseExportName,
      createdOn: filterParamCreatedOn,
    }),
    [
      pageNum,
      pageSize,
      finalSearch,
      sortBy,
      sortDirection,
      finalStatus,
      processExportType,
      filterParamWarehouseExportName,
      filterParamCreatedOn,
    ]
  );

  const { data: warehouseExportResponse } =
    useGetWarehouseExportsQuery(filters);

  const warehouseExportOptions = useMemo(
    () => generateWarehouseOptions(warehouseExportResponse?.warehouses ?? []),
    [warehouseExportResponse?.warehouses]
  );

  const columns = useMemo(() => {
    if (!exportTypeData.length) return [];
    return createColumns(
      pageNum,
      pageSize,
      exportTypeData,
      warehouseExportOptions
    )!;
  }, [pageNum, pageSize, exportTypeData, warehouseExportOptions]);

  if (!exportTypeData.length) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Chưa có dữ liệu vai trò để hiển thị người dùng.
      </div>
    );
  }

  const handleAddVoucher = () => {};

  return (
    <div>
      <WarehouseExportListingContent
        warehouseExport={warehouseExportResponse?.data || []}
        totalWarehouse={warehouseExportResponse?.total || 0}
        columns={columns}
        onAdd={handleAddVoucher}
      />
    </div>
  );
}
