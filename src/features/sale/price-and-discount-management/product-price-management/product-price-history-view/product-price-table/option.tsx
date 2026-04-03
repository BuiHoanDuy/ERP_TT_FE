"use client";

import { useMemo } from "react";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
import type { Code } from "@/types/code";

export function useProductPriceHistoryCodeOptions() {
  const { data: applyForRes } = useGetCodesbyTypeQuery({ type: "ApplyFor" });
  const { data: currencyRes } = useGetCodesbyTypeQuery({ type: "Currency" });
  const { data: statusRes } = useGetCodesbyTypeQuery({ type: "PriceStatus" });

  const applyForOptions = useMemo(
    () =>
      (applyForRes?.data ?? []).map((c: Code) => ({
        label: c.Name ?? c.Code,
        value: c.Code,
      })),
    [applyForRes?.data]
  );
  const currencyOptions = useMemo(
    () =>
      (currencyRes?.data ?? []).map((c: Code) => ({
        label: c.Name ?? c.Code,
        value: c.Code,
      })),
    [currencyRes?.data]
  );
  const statusOptions = useMemo(
    () =>
      (statusRes?.data ?? []).map((c: Code) => ({
        label: c.Name ?? c.Code,
        value: c.Code,
      })),
    [statusRes?.data]
  );

  const currencyMap = useMemo(
    () =>
      Object.fromEntries(
        (currencyRes?.data ?? []).map((c: Code) => [c.Code, c.Name ?? c.Code])
      ),
    [currencyRes?.data]
  );
  const statusMap = useMemo(
    () =>
      Object.fromEntries(
        (statusRes?.data ?? []).map((c: Code) => [c.Code, c.Name ?? c.Code])
      ),
    [statusRes?.data]
  );

  return {
    applyForOptions,
    currencyOptions,
    statusOptions,
    currencyMap,
    statusMap,
    applyForCodes: applyForRes?.data,
  };
}
