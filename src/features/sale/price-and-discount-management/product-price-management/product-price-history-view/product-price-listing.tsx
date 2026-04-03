"use client";
import { ProductPriceListingContent } from "./product-price-listing-content";
import { createColumns } from "./product-price-table/columns";
import { useSearchParams, useRouter } from "next/navigation";
import {
  useGetProductPriceHistoryQuery,
  useExportProductPriceHistoryExcelMutation,
} from "@/store/features/productPrice/productPriceApi";
import { ProductPriceRequest } from "@/types/productPrice";
import React, { useMemo, useCallback, useState, useEffect } from "react";
import { toast } from "sonner";
import { useParams } from "next/navigation";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";
import dayjs from "dayjs";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";

export default function ProductPriceListingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = params?.id as string;
  const pageNum = parseInt(searchParams.get("pageNum") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "10");
  const sort = searchParams.get("sort") || "";
  const startDateFrom = searchParams.get("startDateFrom") || "";
  const startDateTo = searchParams.get("startDateTo") || "";
  const nameFilter = searchParams.get("Name") || "";
  const currencyFilter = searchParams.get("Currency") || "";
  const applyForFilter = searchParams.get("ApplyFor") || "";
  const statusFilter = searchParams.get("Status") || "";
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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
          return { sortBy: "CreatedOn", sortDirection: "desc" };
        }
        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "CreatedOn", sortDirection: "desc" };
        }
        const { id, desc } = sortArray[0];

        // Map frontend column ID to backend sortBy
        const fieldMapping: Record<string, string> = {
          Category: "Category",
          UnitPriceBT: "UnitPriceBT",
          UnitPriceAT: "UnitPriceAT",
          TaxAmt: "TaxAmt",
          TaxRate: "TaxRate",
          ApplyFor: "ApplyFor",
          Currency: "Currency",
          Status: "Status",
          ApplyOn: "ApplyOn",
          CreatedOn: "CreatedOn",
          // Note and CreatedBy are not supported for sorting in backend
        };

        const mappedSortBy = fieldMapping[id] || "CreatedOn";
        const validSortFields = [
          "Category",
          "UnitPriceBT",
          "UnitPriceAT",
          "TaxAmt",
          "TaxRate",
          "ApplyFor",
          "Currency",
          "Status",
          "ApplyOn",
          "CreatedOn",
        ];

        const finalSortBy = validSortFields.includes(mappedSortBy)
          ? mappedSortBy
          : "CreatedOn";

        return {
          sortBy: finalSortBy,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        return { sortBy: "CreatedOn", sortDirection: "desc" };
      }
    },
    []
  );

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  const finalSearch = useMemo(() => {
    const searchTerms = [];
    if (nameFilter) searchTerms.push(nameFilter);
    return searchTerms.join(" ");
  }, [nameFilter]);

  const searchRequest = useMemo((): ProductPriceRequest => {
    return {
      pageNum,
      pageSize,
      search: finalSearch || undefined,
      sortBy,
      sortDirection,
      startDateFrom,
      startDateTo,
      Currency: currencyFilter || undefined,
      ApplyFor: applyForFilter || undefined,
      Status: statusFilter || undefined,
    };
  }, [
    pageNum,
    pageSize,
    finalSearch,
    sortBy,
    sortDirection,
    startDateFrom,
    startDateTo,
    searchParams,
    currencyFilter,
    applyForFilter,
    statusFilter,
  ]);

  const { data: productPricesResponse } = useGetProductPriceHistoryQuery(
    { productId, params: searchRequest },
    {
      skip: !isMounted || !productId,
    }
  );

  const [exportProductPriceHistoryExcel, { isLoading: isExporting }] =
    useExportProductPriceHistoryExcelMutation();

  const { data: applyForRes } = useGetCodesbyTypeQuery({ type: "ApplyFor" });
  const { data: currencyRes } = useGetCodesbyTypeQuery({ type: "Currency" });
  const { data: statusRes } = useGetCodesbyTypeQuery({ type: "PriceStatus" });

  const applyForOptions = useMemo(
    () =>
      (applyForRes?.data ?? []).map((c) => ({
        label: c.DisplayAs ?? c.Name ?? c.Code,
        value: c.Code,
      })),
    [applyForRes?.data]
  );
  const currencyOptions = useMemo(
    () =>
      (currencyRes?.data ?? []).map((c) => ({
        label: c.DisplayAs ?? c.Name ?? c.Code,
        value: c.Code,
      })),
    [currencyRes?.data]
  );
  const statusOptions = useMemo(
    () =>
      (statusRes?.data ?? []).map((c) => ({
        label: c.DisplayAs ?? c.Name ?? c.Code,
        value: c.Code,
      })),
    [statusRes?.data]
  );

  const currencyMap = useMemo(
    () =>
      Object.fromEntries(
        (currencyRes?.data ?? []).map((c) => [
          c.Code,
          c.DisplayAs ?? c.Name ?? c.Code,
        ])
      ),
    [currencyRes?.data]
  );
  const statusMap = useMemo(
    () =>
      Object.fromEntries(
        (statusRes?.data ?? []).map((c) => [
          c.Code,
          c.DisplayAs ?? c.Name ?? c.Code,
        ])
      ),
    [statusRes?.data]
  );

  const handleExport = useCallback(async () => {
    try {
      const exportParams = {
        productId,
        search: finalSearch || undefined,
        Currency: currencyFilter || undefined,
        ApplyFor: applyForFilter || undefined,
        Status: statusFilter || undefined,
        startDateFrom: startDateFrom || undefined,
        startDateTo: startDateTo || undefined,
        sortBy,
        sortDirection,
        format: "xlsx",
      };

      const blob = await exportProductPriceHistoryExcel(exportParams).unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "product_price_history.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Đã xuất Excel lịch sử giá sản phẩm");
    } catch (e) {
      console.error(e);
      toast.error("Xuất Excel thất bại");
    }
  }, [
    exportProductPriceHistoryExcel,
    productId,
    finalSearch,
    currencyFilter,
    applyForFilter,
    statusFilter,
    startDateFrom,
    startDateTo,
    sortBy,
    sortDirection,
  ]);

  const handleDateRangeChange = useCallback(
    (from?: Date, to?: Date) => {
      const params = new URLSearchParams(searchParams.toString());
      if (from) {
        params.set("startDateFrom", dayjs(from).format("YYYY-MM-DD"));
      } else {
        params.delete("startDateFrom");
      }
      if (to) {
        params.set("startDateTo", dayjs(to).format("YYYY-MM-DD"));
      } else {
        params.delete("startDateTo");
      }
      params.set("pageNum", "1");
      router.replace(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  const handleResetFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("startDateFrom");
    params.delete("startDateTo");
    params.delete("Name");
    params.set("pageNum", "1");
    router.replace(`?${params.toString()}`);
  }, [router, searchParams]);

  const applyForDisplayMap = useMemo(
    () =>
      Object.fromEntries(
        (applyForRes?.data ?? []).map((c) => [
          c.Code,
          c.DisplayAs ?? c.Name ?? c.Code,
        ])
      ),
    [applyForRes?.data]
  );

  const columns = useMemo(
    () =>
      createColumns(
        pageNum,
        pageSize,
        applyForRes?.data,
        currencyMap,
        statusMap,
        currencyOptions,
        statusOptions,
        applyForDisplayMap,
        applyForOptions
      ),
    [
      pageNum,
      pageSize,
      applyForRes?.data,
      currencyMap,
      statusMap,
      currencyOptions,
      statusOptions,
      applyForDisplayMap,
      applyForOptions,
    ]
  );

  if (!currencyRes || !applyForRes || !statusRes) {
    return <div>Loading...</div>;
  }

  return (
    <div key={searchParams.toString()}>
      <div className="flex flex-wrap gap-4 mb-6 items-end">
        <div className="flex flex-col gap-1 min-w-[280px]">
          <label className="text-sm font-medium text-gray-700">
            Chọn thời gian
          </label>
          <DateRangePicker
            from={startDateFrom ? new Date(startDateFrom) : undefined}
            to={startDateTo ? new Date(startDateTo) : undefined}
            onFromChange={(date) =>
              handleDateRangeChange(
                date,
                startDateTo ? new Date(startDateTo) : undefined
              )
            }
            onToChange={(date) =>
              handleDateRangeChange(
                startDateFrom ? new Date(startDateFrom) : undefined,
                date
              )
            }
            onApply={handleDateRangeChange}
            placeholder="Chọn khoảng thời gian"
          />
        </div>

        <Button
          type="button"
          className="h-9 px-3 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium border border-gray-300 transition self-end"
          onClick={handleResetFilters}
        >
          Đặt lại bộ lọc
        </Button>
      </div>

      <ProductPriceListingContent
        productPrices={productPricesResponse?.data || []}
        totalProductPrices={productPricesResponse?.total || 0}
        columns={columns}
        onExport={handleExport}
        isExporting={isExporting}
      />
    </div>
  );
}
