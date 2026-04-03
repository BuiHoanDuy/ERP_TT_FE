import { POS_ROUTES } from "../utils/routing/pos-routes";

export type Action = {
  key: string;
  label: string;
  href?: string;
  onClick?: () => void;
  external?: string;
  comingSoon?: boolean;
  disabled?: boolean;
};

export const ACTIONS: Action[] = [
  {
    key: "service",
    label: "Thêm dịch vụ (F9)",
    href: POS_ROUTES.SERVICES,
    comingSoon: true,
  },
  {
    key: "discount",
    label: "Chiết khấu đơn (F6)",
    href: POS_ROUTES.DISCOUNT,
    comingSoon: true,
  },
  {
    key: "promo",
    label: "Khuyến mãi (F8)",
    href: POS_ROUTES.PROMOTIONS,
    comingSoon: true,
  },
  {
    key: "settings",
    label: "Thiết lập chung",
    href: POS_ROUTES.SETTINGS,
    comingSoon: true,
  },
  {
    key: "price",
    label: "Đổi giá bán hàng",
    href: POS_ROUTES.PRICE,
    comingSoon: true,
  },
  {
    key: "customer",
    label: "Thông tin khách hàng",
    href: POS_ROUTES.CUSTOMERS,
    comingSoon: true,
  },
  { key: "clear", label: "Xóa toàn bộ sản phẩm", comingSoon: true },
  {
    key: "return",
    label: "Đổi trả hàng",
    href: POS_ROUTES.RETURNS,
    comingSoon: true,
  },
  {
    key: "orders",
    label: "Xem danh sách đơn",
    href: POS_ROUTES.ORDERS,
    comingSoon: true,
  },
  {
    key: "report",
    label: "Xem báo cáo",
    href: POS_ROUTES.REPORTS,
    comingSoon: true,
  },
  {
    key: "all",
    label: "Tất cả thao tác",
    href: POS_ROUTES.ACTIONS,
    comingSoon: true,
  },
  { key: "withdraw", label: "Rút tiền", onClick: () => {} },
  { key: "voucher", label: "Phiếu giảm giá", comingSoon: true },
  { key: "shift", label: "Bắt đầu ca", href: POS_ROUTES.START_SHIFT },
  { key: "endShift", label: "Kết thúc ca", href: POS_ROUTES.END_SHIFT },
  //   { key: "scan", label: "Quét mã vạch", href: POS_ROUTES.SCAN },
];
