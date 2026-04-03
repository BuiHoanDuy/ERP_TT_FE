"use client";

import { SelectOption } from "@/components/ui/select-option";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { TIME_RANGE_OPTIONS } from "./options";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";

export function TimeRangeFilter() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const validFrom = searchParams.get("validFrom") || "";
  const validTo = searchParams.get("validTo") || "";
  const timeRangeParam = searchParams.get("timeRange") || "";

  // Tính toán range đang chọn
  const selectedTimeRange = useMemo(() => {
    if (timeRangeParam) return timeRangeParam;

    if (validFrom) {
      const today = new Date();
      const fromDate = new Date(validFrom);
      const diffTime = Math.abs(today.getTime() - fromDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 7) return "7";
      if (diffDays === 14) return "14";
      if (diffDays === 30) return "30";
    }

    return "";
  }, [timeRangeParam, validFrom]);

  // Xử lý khi chọn option thời gian
  const handleSelect = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());

      if (value) {
        params.set(key, value);

        if (key === "timeRange") {
          const today = new Date();
          let fromDate: string | undefined;

          if (value === "7") {
            const sevenDaysAgo = new Date(today);
            sevenDaysAgo.setDate(today.getDate() - 7);
            fromDate = dayjs(sevenDaysAgo).format("YYYY-MM-DD");
          } else if (value === "14") {
            const fourteenDaysAgo = new Date(today);
            fourteenDaysAgo.setDate(today.getDate() - 14);
            fromDate = dayjs(fourteenDaysAgo).format("YYYY-MM-DD");
          } else if (value === "30") {
            const thirtyDaysAgo = new Date(today);
            thirtyDaysAgo.setDate(today.getDate() - 30);
            fromDate = dayjs(thirtyDaysAgo).format("YYYY-MM-DD");
          } else if (value === "custom") {
            // reset range khi chọn custom
            params.delete("validFrom");
            params.delete("validTo");
            params.set("pageNum", "1");
            router.replace(`?${params.toString()}`);
            return;
          }

          if (fromDate) {
            params.set("validFrom", fromDate);
            params.delete("validTo");
          }
        }
      } else {
        params.delete(key);
      }

      params.set("pageNum", "1");
      router.replace(`?${params.toString()}`);
    },
    [searchParams, router]
  );

  // Xử lý khi user chọn Apply ở DateRangePicker
  const handleApplyDateRange = useCallback(
    (from?: Date, to?: Date) => {
      const params = new URLSearchParams(searchParams.toString());

      if (from) {
        params.set("validFrom", dayjs(from).format("YYYY-MM-DD"));
      } else {
        params.delete("validFrom");
      }

      if (to) {
        params.set("validTo", dayjs(to).format("YYYY-MM-DD"));
      } else {
        params.delete("validTo");
      }

      params.set("pageNum", "1");
      router.replace(`?${params.toString()}`);
    },
    [searchParams, router]
  );

  const handleResetFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("validFrom");
    params.delete("validTo");
    params.delete("timeRange");
    params.set("pageNum", "1");
    router.replace(`?${params.toString()}`);
  }, [searchParams, router]);

  return (
    <div className="bg-white mb-[7px] flex flex-wrap gap-3 items-end">
      <SelectOption
        options={TIME_RANGE_OPTIONS}
        value={selectedTimeRange}
        onValueChange={(val) => handleSelect("timeRange", val)}
        placeholder="Lựa chọn thời gian"
        className="w-40 lg:w-56 [&_button]:h-8"
      />

      {selectedTimeRange === "custom" && (
        <DateRangePicker
          from={validFrom ? new Date(validFrom) : undefined}
          to={validTo ? new Date(validTo) : undefined}
          onFromChange={() => {}}
          onToChange={() => {}}
          onApply={handleApplyDateRange}
          placeholder="Chọn khoảng thời gian"
          className="w-40 lg:w-56 h-8"
        />
      )}

      <Button
        type="button"
        className="h-8 px-3 ml-[-4px] rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium border border-gray-300 transition"
        onClick={handleResetFilters}
      >
        Đặt lại bộ lọc
      </Button>
    </div>
  );
}
