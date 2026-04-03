"use client";

import { OrderListingContent } from "./order-listing";
import { createColumns } from "./order-table/column";
import { DateRangePicker } from "@/components/ui/date-range-picker-single";
import { DateRange } from "react-day-picker";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OrderSummary } from "./order-summary";
import { parseAsInteger, parseAsJson, useQueryState } from "nuqs";
import {
  useGetOrdersQuery,
  useGetSummaryOrderQuery,
} from "@/store/features/order/orderApi";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import z from "zod";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";

export function OrderPage() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [status, setStatus] = useQueryState("status");
  const [search, setSearch] = useQueryState("search", { defaultValue: "" });
  const isFilterActive =
    (search && search.trim() !== "") ||
    (status && status !== "") ||
    dateRange?.from ||
    dateRange?.to;
  type SortState = { id: string; desc: boolean }[];
  const sortSchema = z.array(
    z.object({
      id: z.string(),
      desc: z.boolean(),
    })
  );

  const [sort] = useQueryState(
    "sort",
    parseAsJson<SortState>(sortSchema.parse)
  );

  const debouncedSetSearch = useDebouncedCallback((val: string) => {
    setSearch(val || "");
  }, 500);

  const {
    data: summaryData,
    isLoading: isSummaryLoading,
    error: summaryError,
  } = useGetSummaryOrderQuery();
  const { data: orders } = useGetOrdersQuery({
    pageNum,
    pageSize,
    search,
    status: status ?? undefined,
    dateFrom: dateRange?.from ? dateRange.from.toISOString() : undefined,
    dateTo: dateRange?.to ? dateRange.to.toISOString() : undefined,
    sortBy: sort && sort.length > 0 ? sort[0].id : undefined,
    sortDirection:
      sort && sort.length > 0 ? (sort[0].desc ? "DESC" : "ASC") : undefined,
  });

  const { data: statusOrder } = useGetCodesbyTypeQuery({
    type: "OrderStatus",
  });

  const columns = createColumns(pageNum, pageSize);

  if (!orders || !summaryData || !statusOrder) {
    return <div>Đang tải</div>;
  }

  return (
    <>
      <OrderSummary
        summaryData={summaryData.data!}
        isLoading={isSummaryLoading}
        error={summaryError}
      />

      <div className="flex gap-4 mb-2 mt-3">
        <Input
          type="text"
          placeholder="Tìm kiếm"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            debouncedSetSearch(e.target.value);
          }}
          className="w-60 h-9 border p-2 rounded-md"
        />
        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
          placeholder="Ngày tạo đơn hàng"
        />
        <Select value={status ?? undefined} onValueChange={setStatus}>
          <SelectTrigger className="w-50 h-10">
            <SelectValue placeholder="Chọn trạng thái" />
          </SelectTrigger>
          <SelectContent>
            {statusOrder.data.map((opt) => (
              <SelectItem key={opt.Code} value={opt.Code}>
                {opt.DisplayAs}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isFilterActive && (
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 text-black-600 border-black-600 hover:bg-red-50 transition cursor-pointer"
            onClick={() => {
              setSearch("");
              setStatus("");
              setDateRange(undefined);
            }}
          >
            <X size={16} />
            Xóa bộ lọc
          </Button>
        )}{" "}
      </div>

      <OrderListingContent
        orders={orders!.data}
        totalOrders={orders?.total}
        columns={columns}
      />
    </>
  );
}
