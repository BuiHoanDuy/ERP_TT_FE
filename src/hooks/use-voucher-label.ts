"use client";

import { useParams } from "next/navigation";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  voucherApi,
  useGetVoucherDetailQuery,
} from "@/store/features/voucher/voucherApi";

/**
 * Resolve a voucher display label (e.g., `code`) by id.
 * - First reads from RTK Query cache to avoid refetching.
 * - Optionally fetches if not in cache.
 */
export function useVoucherLabel(explicitId?: string) {
  const params = useParams();
  const id = (explicitId || (params?.id as string)) ?? "";

  // Read cached detail if available
  const cachedDetail = useSelector(
    voucherApi.endpoints.getVoucherDetail.select(id)
  )?.data;

  // Fetch if cache is missing and we have an id
  const { data: fetchedDetail } = useGetVoucherDetailQuery(id!, {
    skip: !id,
  });

  const label = useMemo(() => {
    return cachedDetail?.data?.code || fetchedDetail?.data?.code || id || "";
  }, [cachedDetail, fetchedDetail, id]);

  return { id, label };
}
