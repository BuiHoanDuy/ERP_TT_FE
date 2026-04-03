"use client";

import { useEffect, useMemo, useState } from "react";
import { useGetApplicableVouchersMutation } from "@/store/features/voucher/voucherApi";
import { PosVoucher } from "@/app/(pos)/types/voucher";

export function useApplicableVouchers(orderTotal: number, open: boolean) {
  const [fetchApplicable, { isLoading }] = useGetApplicableVouchersMutation();
  const [vouchers, setVouchers] = useState<PosVoucher[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pageNum, setPageNum] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!open) return;
    setPageNum(1);
    fetchApplicable({ orderTotal, pageNum: 1, pageSize })
      .unwrap()
      .then((res) => {
        const data = res?.data || [];
        setVouchers(data as unknown as PosVoucher[]);
        setTotal(data.length);
      })
      .catch(() => setVouchers([]));
  }, [open, orderTotal, fetchApplicable, pageSize]);

  const loadMore = async () => {
    const nextPage = pageNum + 1;
    const res = await fetchApplicable({
      orderTotal,
      pageNum: nextPage,
      pageSize,
    }).unwrap();
    const next = (res?.data || []) as unknown as PosVoucher[];
    setVouchers((prev) => [...prev, ...next]);
    setPageNum(nextPage);
    setTotal((prev) => prev + next.length);
  };

  const filtered = useMemo(() => {
    const s = (query || "").toLowerCase();
    return (vouchers || []).filter((v) => {
      const code = v?.code ?? "";
      const name = v?.name ?? "";
      const haystack = `${String(code)} ${String(name)}`.toLowerCase();
      return haystack.includes(s);
    });
  }, [vouchers, query]);

  return {
    isLoading,
    vouchers: filtered,
    rawVouchers: vouchers,
    total,
    canLoadMore: vouchers.length < total,
    loadMore,
    selectedId,
    setSelectedId,
    query,
    setQuery,
  };
}
