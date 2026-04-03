"use client";
import { ProductPriceListingContent } from "./product-price-listing-content";
import { createColumns } from "./product-price-table/columns";
import {
  useGetProductPricesQuery,
  useExportProductPricesExcelMutation,
} from "@/store/features/productPrice/productPriceApi";
import { ProductPriceRequest } from "@/types/productPrice";
import React, { useMemo, useCallback, useState, useEffect } from "react";
import { productPrice } from "@/types/productPrice";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useQueryState, parseAsString, parseAsInteger } from "nuqs";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";
import dayjs from "dayjs";
import { useProductPriceViewCodeOptions } from "./product-price-table/option";
import { useGetCategoriesQuery } from "@/store/features/category/categoryApi";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";

export default function ProductPriceListingPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [datePickerKey, setDatePickerKey] = useState(0);

  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [startDateFrom] = useQueryState(
    "startDateFrom",
    parseAsString.withDefault("")
  );
  const [startDateTo] = useQueryState(
    "startDateTo",
    parseAsString.withDefault("")
  );
  const [nameFilter] = useQueryState("Name", parseAsString.withDefault(""));
  const [currencyFilter] = useQueryState(
    "Currency",
    parseAsString.withDefault("")
  );
  const [categoryId] = useQueryState(
    "categoryId",
    parseAsString.withDefault("")
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!startDateFrom && !startDateTo) {
      setDatePickerKey((prev) => prev + 1);
    }
  }, [startDateFrom, startDateTo]);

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
        return {
          sortBy: id,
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
      startDateFrom: startDateFrom || undefined,
      startDateTo: startDateTo || undefined,
      Currency: currencyFilter || undefined,
      categoryId: categoryId || undefined,
    };
  }, [
    pageNum,
    pageSize,
    finalSearch,
    sortBy,
    sortDirection,
    startDateFrom,
    startDateTo,
    currencyFilter,
    categoryId,
  ]);

  const { data: productPricesResponse } = useGetProductPricesQuery(
    searchRequest,
    {
      skip: !isMounted,
    }
  );

  const [exportProductPricesExcel, { isLoading: isExporting }] =
    useExportProductPricesExcelMutation();

  const { currencyOptions, currencyMap } = useProductPriceViewCodeOptions();

  const { data: currencyRes } = useGetCodesbyTypeQuery({ type: "Currency" });
  const { data: categoriesPage } = useGetCategoriesQuery({
    pageNum: 1,
    pageSize: 1000,
  });
  const categoryOptions = useMemo(
    () =>
      (categoriesPage?.data || []).map((cat) => ({
        label: cat.name,
        value: cat.id,
      })),
    [categoriesPage]
  );

  const handleHistory = useCallback(
    (productPrice: productPrice) => {
      router.push(
        `/sale/price-and-discount-management/product-price-management/history/${productPrice.ProductId}`
      );
    },
    [router]
  );

  const handleDetails = useCallback(
    (productPrice: productPrice) => {
      router.push(
        `/sale/price-and-discount-management/product-price-management/detail/${productPrice.ProductId}`
      );
    },
    [router]
  );

  const handleExport = useCallback(async () => {
    try {
      const exportParams = {
        search: finalSearch || undefined,
        Currency: currencyFilter || undefined,
        categoryId: categoryId || undefined,
        startDateFrom: startDateFrom || undefined,
        startDateTo: startDateTo || undefined,
        sortBy,
        sortDirection,
        format: "xlsx",
      };

      const blob = await exportProductPricesExcel(exportParams).unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "product_prices.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Đã xuất Excel giá sản phẩm");
    } catch (e) {
      console.error(e);
      toast.error("Xuất Excel thất bại");
    }
  }, [
    exportProductPricesExcel,
    finalSearch,
    currencyFilter,
    categoryId,
    startDateFrom,
    startDateTo,
    sortBy,
    sortDirection,
  ]);

  const handleDateRangeChange = useCallback(
    (from?: Date, to?: Date) => {
      const params = new URLSearchParams(window.location.search);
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
    [router]
  );

  const handleResetFilters = useCallback(() => {
    const params = new URLSearchParams();
    params.set("pageNum", "1");
    params.set("pageSize", pageSize.toString());
    router.replace(`?${params.toString()}`);
  }, [router, pageSize]);

  const columns = useMemo(
    () =>
      createColumns(
        pageNum,
        pageSize,
        handleHistory,
        handleDetails,
        currencyOptions,
        currencyMap,
        categoryOptions
      ),
    [
      pageNum,
      pageSize,
      handleHistory,
      handleDetails,
      currencyOptions,
      currencyMap,
      categoryOptions,
    ]
  );
  if (!categoriesPage || !currencyRes) {
    return <div>Loading...</div>;
  }
  return (
    <div>
      <div className="flex flex-wrap gap-4 mb-6 items-end">
        <div className="flex flex-col gap-1 min-w-[280px]">
          <label className="text-sm font-medium text-gray-700">
            Chọn thời gian
          </label>
          <DateRangePicker
            key={datePickerKey}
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
