"use client";
import React from "react";
// Removed Card imports as we no longer use Card wrapper
import { Button } from "@/components/ui/button";
import { Upload, Download, Boxes } from "lucide-react";
import { DateRangePicker } from "@/components/ui/date-range-picker-single";
import { useSearchParams, useRouter } from "next/navigation";
import { useCallback } from "react";
import dayjs from "dayjs";

type HeaderActionsProps = {
  onImport?: () => void;
  onExport?: () => void;
  isImporting?: boolean;
  isExporting?: boolean;
};

type Props = {
  children: React.ReactNode;
};

export function ProductListingContent({
  children,
  onImport,
  onExport,
  isImporting,
  isExporting,
}: Props & HeaderActionsProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const startDate = searchParams.get("startDate") || "";
  const endDate = searchParams.get("endDate") || "";

  const handleDateRangeChange = useCallback(
    (range: { from?: Date; to?: Date } | undefined) => {
      const params = new URLSearchParams(searchParams.toString());

      if (range?.from) {
        params.set("startDate", dayjs(range.from).format("YYYY-MM-DD"));
      } else {
        params.delete("startDate");
      }

      if (range?.to) {
        params.set("endDate", dayjs(range.to).format("YYYY-MM-DD"));
      } else {
        params.delete("endDate");
      }

      params.set("pageNum", "1");
      router.replace(`?${params.toString()}`);
    },
    [searchParams, router]
  );

  const handleResetFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("startDate");
    params.delete("endDate");
    params.set("pageNum", "1");
    router.replace(`?${params.toString()}`);
  }, [searchParams, router]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Boxes className="w-8 h-8" />
          Danh sách sản phẩm
        </h1>
        <div className="flex items-center gap-2">
          {onImport ? (
            <Button
              variant="outline"
              onClick={onImport}
              disabled={isImporting}
              className="cursor-pointer"
            >
              <Upload className="w-4 h-4 mr-2" />
              {isImporting ? "Đang nhập..." : "Nhập"}
            </Button>
          ) : null}
          {onExport ? (
            <Button
              variant="outline"
              onClick={onExport}
              disabled={isExporting}
              className="cursor-pointer"
            >
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? "Đang xuất..." : "Xuất"}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6 items-end">
        <div className="flex flex-col gap-1">
          <DateRangePicker
            value={{
              from: startDate ? new Date(startDate) : undefined,
              to: endDate ? new Date(endDate) : undefined,
            }}
            onChange={handleDateRangeChange}
            className="w-full"
          />
        </div>

        <Button
          type="button"
          className="h-9 px-3 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium border border-gray-300 transition self-end"
          onClick={handleResetFilters}
        >
          Đặt lại thời gian
        </Button>
      </div>

      {children}
    </div>
  );
}
