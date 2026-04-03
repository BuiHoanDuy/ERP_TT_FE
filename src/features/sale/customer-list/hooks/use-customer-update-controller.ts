"use client";

import { useParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import { useGetOrdersOfUserQuery } from "@/store/features/order/orderApi";
import type { Order } from "@/types/order";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/error";
import { SortDirection } from "@/types/request/customer";

export interface CustomerUpdateController {
  data: {
    orders: Order[];
    total: number;
  };
  state: {
    isLoading: boolean;
    errorMessage?: string;
  };
  table: {
    pageNum: number;
    pageSize: number;
    sortBy?: string;
    sortDirection?: SortDirection;
    fromDate?: string;
    toDate?: string;
  };
  modal: {
    isDeleteOpen: boolean;
    orderToDelete: Order | null;
    openDelete: (order: Order) => void;
    confirmDelete: () => void; // TODO: call cancel API when available
    cancelDelete: () => void;
  };
}

/**
 * Controller hook cho trang lịch sử đơn hàng của 1 khách hàng
 * - Lấy id từ route params
 * - Đọc params bảng từ URL (nuqs)
 * - Chuẩn hoá params gửi API (không gửi chuỗi rỗng)
 * - Gói logic modal xoá
 */
export function useCustomerUpdateController(): CustomerUpdateController {
  const params = useParams();
  const customerId =
    typeof params?.id === "string"
      ? params.id
      : Array.isArray(params?.id)
        ? params.id[0]
        : "";

  // URL states
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [sortBy] = useQueryState("sortBy", parseAsString.withDefault(""));
  const [sortDirectionRaw] = useQueryState(
    "sortDirection",
    parseAsString.withDefault("")
  );
  const [fromDate] = useQueryState("fromDate", parseAsString.withDefault(""));
  const [toDate] = useQueryState("toDate", parseAsString.withDefault(""));

  // Chuẩn hoá params sạch
  const safeParams = useMemo(() => {
    const sd = sortDirectionRaw?.toLowerCase();
    const sortDirection =
      sd === "asc" || sd === "desc" ? (sd as SortDirection) : undefined;
    return {
      pageNum,
      pageSize,
      sortBy: sortBy || undefined,
      sortDirection,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
    } as const;
  }, [pageNum, pageSize, sortBy, sortDirectionRaw, fromDate, toDate]);

  const queryArg = useMemo(
    () => ({ customerId, params: safeParams }),
    [customerId, safeParams]
  );

  const { data, isLoading, error } = useGetOrdersOfUserQuery(queryArg, {
    skip: !customerId,
    selectFromResult: (res) => ({
      isLoading: res.isLoading,
      error: res.error,
      data: res.data
        ? {
            data: (res.data.data as Order[]) ?? [],
            total: (res.data.total as number) ?? 0,
          }
        : { data: [], total: 0 },
    }),
  });

  // Modal xoá
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);

  const openDelete = useCallback((order: Order) => {
    setOrderToDelete(order);
    setIsDeleteOpen(true);
  }, []);

  const confirmDelete = useCallback(() => {
    // TODO: gọi API hủy khi sẵn sàng
    toast.info("Chức năng đang phát triển");
    setIsDeleteOpen(false);
    setOrderToDelete(null);
  }, []);

  const cancelDelete = useCallback(() => {
    setIsDeleteOpen(false);
    setOrderToDelete(null);
  }, []);

  const errorMessage = error
    ? extractErrorMessage(error, "Có lỗi xảy ra khi tải dữ liệu đơn hàng")
    : undefined;

  return {
    data: {
      orders: data?.data ?? [],
      total: data?.total ?? 0,
    },
    state: {
      isLoading,
      errorMessage,
    },
    table: {
      pageNum,
      pageSize,
      sortBy: safeParams.sortBy,
      sortDirection: safeParams.sortDirection,
      fromDate: safeParams.fromDate,
      toDate: safeParams.toDate,
    },
    modal: {
      isDeleteOpen,
      orderToDelete,
      openDelete,
      confirmDelete,
      cancelDelete,
    },
  };
}
