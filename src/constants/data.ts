import { NavItem, SidebarSettingsItem } from "@/types";

export type Product = {
  photo_url: string;
  name: string;
  description: string;
  created_at: string;
  price: number;
  id: number;
  category: string;
  updated_at: string;
};

//Info: The following data is used for the sidebar navigation and Cmd K bar.
export const navItems: NavItem[] = [
  {
    title: "Trang chủ",
    url: "/dashboard",
    icon: "dashboard",
    isActive: false,
    shortcut: ["d", "d"],
    items: [],
  },
  {
    title: "Quản lý người dùng",
    url: "/dashboard/users-management",
    icon: "users",
  },
  {
    title: "Quản lý phiên đăng nhập",
    url: "/dashboard/user-sessions-management",
    icon: "inventory",
  },
  {
    title: "Quản lý vai trò",
    url: "/dashboard/role-management",
    icon: "user",
  },
  {
    title: "Quản lý chức năng",
    url: "/dashboard/functions-management",
    icon: "database", // Hoặc icon phù hợp khác
    isActive: false,
  },
  {
    title: "Quản lý chi nhánh",
    url: "/dashboard/branches-management",
    icon: "building",
  },
  {
    title: "Quản lý đơn hàng",
    url: "/dashboard/orders",
    icon: "receipt",
    isActive: false,
  },
  {
    title: "Quản lý kho",
    url: "#",
    icon: "warehouse",
    shortcut: ["w", "w"],
    isActive: false,
    items: [
      {
        title: "Tồn kho",
        url: "/dashboard/warehouse/overview",
        icon: "inventory",
        shortcut: ["n", "r"],
      },
      {
        title: "Đặt hàng nhập",
        url: "/dashboard/warehouse/order-in",
        icon: "settings",
        shortcut: ["n", "r"],
      },
      {
        title: "Nhập hàng",
        url: "/dashboard/warehouse/receive_inventories",
        icon: "inventory",
        shortcut: ["n", "r"],
      },
      {
        title: "Trả hàng nhập",
        url: "/dashboard/warehouse/return_inventories",
        icon: "settings",
        shortcut: ["n", "r"],
      },
      {
        title: "Chuyển kho",
        url: "/dashboard/warehouse/transfer_inventories",
        icon: "settings",
        shortcut: ["n", "r"],
      },
      {
        title: "Nhà cung cấp",
        url: "/dashboard/warehouse/suppliers",
        icon: "settings",
        shortcut: ["n", "r"],
      },
    ],
  },
  {
    title: "Quản lý nhân sự",
    url: "/dashboard/personnel",
    icon: "users",
    isActive: false,
  },
  {
    title: "Quản lý hóa đơn",
    url: "/dashboard/invoice-management",
    icon: "receipt",
    isActive: false,
  },
  {
    title: "Quản lý thiết bị người dùng",
    url: "/dashboard/user-device-management",
    icon: "warehouse",
    shortcut: ["w", "w"],
    isActive: false,
  },
  {
    title: "Cài đặt",
    url: "/dashboard/settings",
    icon: "settings",
    shortcut: ["s", "s"],
    isActive: false,
    items: [],
  },
];

export const sidebarSettingsItems: SidebarSettingsItem[] = [
  {
    title: "Cấu hình chung",
    url: "/dashboard/settings",
    icon: "settings",
  },
  {
    title: "Quản lý chi nhánh",
    url: "/dashboard/settings/branches-management",
    icon: "building",
  },
  {
    title: "Xử lý đơn hàng",
    url: "/dashboard/settings/orders",
    icon: "clipboardList",
  },
  {
    title: "Phương thức thanh toán",
    url: "/dashboard/settings/payment-methods",
    icon: "creditCard",
  },
  {
    title: "Trang thanh toán",
    url: "/dashboard/settings/checkout",
    icon: "shoppingCart",
  },
  {
    title: "Thuế",
    url: "/dashboard/settings/taxes",
    icon: "receipt",
  },
  {
    title: "Đối tác vận chuyển",
    url: "/dashboard/settings/shipping-partners",
    icon: "truck",
  },
  {
    title: "Cấu hình vận chuyển",
    url: "/dashboard/settings/shipping",
    icon: "truckDelivery",
  },
  {
    title: "Quản lý nhân viên",
    url: "/dashboard/settings/users-management",
    icon: "users",
  },
  {
    title: "Quản lý vai trò người dùng",
    url: "/dashboard/role-management",
    icon: "userPlus",
  },
  {
    title: "Kênh bán hàng",
    url: "/dashboard/settings/sales-channels",
    icon: "share",
  },
  {
    title: "Thông báo",
    url: "/dashboard/settings/notifications",
    icon: "bell",
  },
  {
    title: "Quản lý file",
    url: "/dashboard/settings/files",
    icon: "folder",
  },
  {
    title: "Mẫu in",
    url: "/dashboard/settings/print-templates",
    icon: "printer",
  },
  {
    title: "Gói dịch vụ",
    url: "/dashboard/settings/service-packages",
    icon: "package",
  },
  {
    title: "Nhật ký hoạt động",
    url: "/dashboard/settings/activity-log-management",
    icon: "activity",
  },
  {
    title: "Metafield",
    url: "/dashboard/settings/metafields",
    icon: "database",
  },
];
export interface SaleUser {
  id: number;
  name: string;
  email: string;
  amount: string;
  image: string;
  initials: string;
}

export const recentSalesData: SaleUser[] = [
  {
    id: 1,
    name: "Olivia Martin",
    email: "olivia.martin@email.com",
    amount: "+$1,999.00",
    image: "https://api.slingacademy.com/public/sample-users/1.png",
    initials: "OM",
  },
  {
    id: 2,
    name: "Jackson Lee",
    email: "jackson.lee@email.com",
    amount: "+$39.00",
    image: "https://api.slingacademy.com/public/sample-users/2.png",
    initials: "JL",
  },
  {
    id: 3,
    name: "Isabella Nguyen",
    email: "isabella.nguyen@email.com",
    amount: "+$299.00",
    image: "https://api.slingacademy.com/public/sample-users/3.png",
    initials: "IN",
  },
  {
    id: 4,
    name: "William Kim",
    email: "will@email.com",
    amount: "+$99.00",
    image: "https://api.slingacademy.com/public/sample-users/4.png",
    initials: "WK",
  },
  {
    id: 5,
    name: "Sofia Davis",
    email: "sofia.davis@email.com",
    amount: "+$39.00",
    image: "https://api.slingacademy.com/public/sample-users/5.png",
    initials: "SD",
  },
];
