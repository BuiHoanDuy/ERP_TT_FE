"use client";

import { useParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useGetCustomerLoyaltyQuery } from "@/store/features/customer/customerApi";
import { PointsHistoryTable } from "@/features/sale/customer-list/components/points-history-table";
import {
  useQueryState,
  parseAsInteger,
  parseAsString,
  parseAsArrayOf,
} from "nuqs";
import { createPointsColumns } from "@/features/sale/customer-list/components/points-history-table/columns";

export default function PointsTabPage() {
  const { id } = useParams();

  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  // Legacy date params (keep reading if present)
  const [fromDate] = useQueryState("fromDate", parseAsString.withDefault(""));
  const [toDate] = useQueryState("toDate", parseAsString.withDefault(""));
  // Toolbar select filters encode arrays in query params
  const [year] = useQueryState(
    "Year",
    parseAsArrayOf(parseAsString, ",").withDefault([])
  );
  const [transactionTypes] = useQueryState(
    "TransactionType",
    parseAsArrayOf(parseAsString, ",").withDefault([])
  );

  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "", sortDirection: "asc" };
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
  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  const columns = useMemo(
    () => createPointsColumns(pageNum, pageSize),
    [pageNum, pageSize]
  );

  const {
    data: loyaltyData,
    isLoading,
    error,
  } = useGetCustomerLoyaltyQuery({
    customerId: id as string,
    params: {
      pageNum,
      pageSize,
      sortBy: sortBy,
      sortDirection: sortDirection,
      fromDate,
      toDate,
      year,
      transactionTypes,
    },
  });
  const totalPoints = loyaltyData?.total || 0;

  if (error) {
    return (
      <Card className="bg-gray-50">
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            Có lỗi xảy ra khi tải dữ liệu điểm thưởng
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="bg-gray-50">
      <div>
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[200px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">
                Đang tải dữ liệu điểm thưởng...
              </p>
            </div>
          </div>
        ) : (
          <PointsHistoryTable
            data={loyaltyData?.data || []}
            totalItems={totalPoints}
            columns={columns}
          />
        )}
      </div>
    </div>
  );
}
