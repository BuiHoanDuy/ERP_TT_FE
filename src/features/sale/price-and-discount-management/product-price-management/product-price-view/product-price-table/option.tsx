"use client";

import { useMemo } from "react";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
import type { Code } from "@/types/code";

export function useProductPriceViewCodeOptions() {
  const { data: currencyRes } = useGetCodesbyTypeQuery({ type: "Currency" });

  const currencyOptions = useMemo(
    () =>
      (currencyRes?.data ?? []).map((c: Code) => ({
        label: c.DisplayAs ?? c.Value ?? c.Code,
        value: c.Code,
      })),
    [currencyRes?.data]
  );

  const currencyMap = useMemo(
    () =>
      Object.fromEntries(
        (currencyRes?.data ?? []).map((c: Code) => [
          c.Code,
          c.DisplayAs ?? c.Value ?? c.Code,
        ])
      ),
    [currencyRes?.data]
  );

  return { currencyOptions, currencyMap };
}
