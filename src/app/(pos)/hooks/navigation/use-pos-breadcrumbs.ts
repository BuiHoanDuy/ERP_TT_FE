"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { getBreadcrumbsForPath } from "../../config/breadcrumbs";

export type PosCrumb = {
  label: string;
  href?: string;
  active?: boolean;
};

export function usePosBreadcrumbs(extra: PosCrumb[] = []) {
  const pathname = usePathname();

  const base = useMemo<PosCrumb[]>(() => {
    if (!pathname) return [];
    return getBreadcrumbsForPath(pathname);
  }, [pathname]);

  return useMemo(() => [...base, ...extra], [base, extra]);
}
