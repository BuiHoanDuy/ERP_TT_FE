export type PosCrumb = {
  label: string;
  href?: string;
  active?: boolean;
};

import { POS_ROUTES } from "../utils/routing/pos-routes";

const ROUTE_LABELS: Record<string, string> = {
  [POS_ROUTES.DEFAULT]: "POS",
  [POS_ROUTES.SERVICES]: "Dịch vụ",
  [POS_ROUTES.DISCOUNT]: "Chiết khấu",
  [POS_ROUTES.PROMOTIONS]: "Khuyến mãi",
  [POS_ROUTES.SETTINGS]: "Cài đặt",
  [POS_ROUTES.PRICE]: "Đổi giá",
  [POS_ROUTES.CUSTOMERS]: "Khách hàng",
  [POS_ROUTES.RETURNS]: "Đổi trả",
  [POS_ROUTES.ORDERS]: "Đơn hàng",
  [POS_ROUTES.REPORTS]: "Báo cáo",
  [POS_ROUTES.ACTIONS]: "Thao tác",
  [POS_ROUTES.SHIFT]: "Ca làm",
  [POS_ROUTES.START_SHIFT]: "Bắt đầu ca",
  [POS_ROUTES.END_SHIFT]: "Kết thúc ca",
};

export const POS_BREADCRUMB_MAPPING: Record<string, PosCrumb[]> =
  Object.entries(ROUTE_LABELS).reduce(
    (acc, [path]) => {
      const segments = path.split("/").filter(Boolean);
      const trail: PosCrumb[] = segments.map((_, i) => {
        const href = `/${segments.slice(0, i + 1).join("/")}`;
        const label = ROUTE_LABELS[href] || decodeURIComponent(segments[i]);
        return {
          label,
          href,
          active: false,
        };
      });
      acc[path] = trail;
      return acc;
    },
    {} as Record<string, PosCrumb[]>
  );

export function getBreadcrumbsForPath(pathname: string): PosCrumb[] {
  const normalizedPath = pathname.replace("/(pos)", "");
  const segments = normalizedPath.split("/").filter(Boolean);
  const breadcrumbs: PosCrumb[] = [];

  breadcrumbs.push({
    label: "Trang chủ",
    href: "/",
    active: normalizedPath === "/",
  });

  if (segments[0] === "pos") {
    breadcrumbs.push({
      label: "POS",
      href: "/pos",
      active: normalizedPath === "/pos",
    });
  }

  segments.forEach((segment, index) => {
    if (index === 0) return; // skip leading "pos" which is added above
    const href = "/" + segments.slice(0, index + 1).join("/");
    const label =
      ROUTE_LABELS[href] ||
      segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");
    breadcrumbs.push({
      label,
      href,
      active: normalizedPath === href,
    });
  });

  return breadcrumbs;
}
