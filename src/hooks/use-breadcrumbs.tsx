"use client";

import { useParams, usePathname, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { useVoucherLabel } from "./use-voucher-label";

type BreadcrumbItem = {
  title: string;
  link: string;
};

const routeMapping: Record<string, BreadcrumbItem[]> = {
  "/dashboard": [{ title: "Trang chủ", link: "/dashboard" }],
  "/dashboard/employee": [
    { title: "Trang chủ", link: "/dashboard" },
    { title: "Nhân sự", link: "/dashboard/employee" },
  ],
  "/dashboard/product": [
    { title: "Trang chủ", link: "/dashboard" },
    { title: "Sản phẩm", link: "/dashboard/product" },
  ],
  "/system/user-management/user-list": [
    { title: "Quản lý người dùng", link: "" },
    {
      title: "Danh sách người dùng",
      link: "/system/user-management/user-list",
    },
  ],
  "/system/user-management/user-device-management": [
    { title: "Quản lý người dùng", link: "/system/user-management" },
    {
      title: "Quản lý thiết bị",
      link: "/system/user-management/user-device-management",
    },
  ],
  "/system/user-management/user-session": [
    { title: "Quản lý người dùng", link: "/system/user-management" },
    {
      title: "Lịch sử hoạt động",
      link: "/system/user-management/user-session",
    },
  ],
  "/system/role-management/role-list": [
    { title: "Quản lý vai trò", link: "" },
    {
      title: "Danh sách vai trò",
      link: "/system/role-management/role-list",
    },
  ],
  "/system/role-management/function-management": [
    { title: "Quản lý vai trò", link: "/system/role-management" },
    {
      title: "Quản lý chức năng",
      link: "/system/role-management/function-management",
    },
  ],
  "/system/notification-management/notification-setting": [
    {
      title: "Quản lý thông báo",
      link: "/system/notification-management",
    },
    {
      title: "Cài đặt thông báo",
      link: "/system/notification-management/notification-setting",
    },
  ],
  "/system/notification-management/notification-template-management": [
    {
      title: "Quản lý thông báo",
      link: "/system/notification-management",
    },
    {
      title: "Quản lý mẫu thông báo",
      link: "/system/notification-management/notification-template-management",
    },
  ],
  "/system/notification-management/push-notification-management": [
    {
      title: "Quản lý thông báo",
      link: "/system/notification-management",
    },
    {
      title: "Quản lý gửi thông báo",
      link: "/system/notification-management/push-notification-management",
    },
  ],
  "/system/setting-management/system-setting": [
    { title: "Quản lý cài đặt", link: "/system/setting-management" },
    {
      title: "Cài đặt hệ thống",
      link: "/system/setting-management/system-setting",
    },
  ],
  "/system/setting-management/module-setting": [
    {
      title: "Quản lý cài đặt",
      link: "/system/setting-management/module-setting",
    },
    {
      title: "Cài đặt Module",
      link: "/system/setting-management/module-setting",
    },
  ],
  "/system/setting-management/environment-setting": [
    {
      title: "Quản lý cài đặt",
      link: "/system/setting-management/environment-setting",
    },
    {
      title: "Cài đặt môi trường",
      link: "/system/setting-management/environment-setting",
    },
  ],
  "/system/setting-management/code-type-management": [
    {
      title: "Quản lý cài đặt",
      link: "/system/setting-management",
    },
    {
      title: "Quản lý Code & Code Type",
      link: "/system/setting-management/code-type-management",
    },
  ],
  "/inventory/supplier-management/supplier-list": [
    { title: "Quản lý kho", link: "/inventory" },
    {
      title: "Quản lý nhà cung cấp",
      link: "/inventory/supplier-management",
    },
    {
      title: "Danh sách nhà cung cấp",
      link: "/inventory/supplier-management/supplier-list",
    },
  ],
  "/inventory/supplier-management/supplier-group-management": [
    { title: "Quản lý kho", link: "/inventory" },
    {
      title: "Quản lý nhà cung cấp",
      link: "/inventory/supplier-management",
    },
    {
      title: "Nhóm nhà cung cấp",
      link: "/inventory/supplier-management/supplier-group-management",
    },
  ],
  "/inventory/warehouse-import-export-management/warehouse-export": [
    { title: "Quản lý kho", link: "/inventory" },
    {
      title: "Quản lý nhập/xuất kho",
      link: "/inventory/warehouse-import-export-management",
    },
    {
      title: "Xuất kho",
      link: "/inventory/warehouse-import-export-management/warehouse-export",
    },
  ],
  "/inventory/warehouse-management/warehouse-import": [
    { title: "Quản lý kho", link: "/inventory" },
    {
      title: "Quản lý xuất/nhập kho",
      link: "/inventory/warehouse-management",
    },
    {
      title: "Nhập kho",
      link: "/inventory/warehouse-management/warehouse-import",
    },
  ],
  "/sale/promotion-management/promotion-setting": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Quản lý khuyến mãi",
      link: "/sale/promotion-management",
    },
    {
      title: "Thiết lập khuyến mãi",
      link: "/sale/promotion-management/promotion-setting",
    },
  ],
  "/inventory/supplier-management/supplier-type-management": [
    { title: "Quản lý kho", link: "/inventory" },
    {
      title: "Quản lý nhà cung cấp",
      link: "/inventory/supplier-management",
    },
    {
      title: "Loại nhà cung cấp",
      link: "/inventory/supplier-management/supplier-type-management",
    },
  ],
  "/sale/promotion-management/promotion-setup": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Quản lý khuyến mãi",
      link: "/sale/promotion-management",
    },
    {
      title: "Thiết lập khuyến mãi",
      link: "/sale/promotion-management/promotion-setting",
    },
  ],
  "/sale/promotion-management/voucher-management": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Quản lý khuyến mãi",
      link: "/sale/promotion-management",
    },
    {
      title: "Quản lý phiếu giảm giá",
      link: "/sale/promotion-management/voucher-management",
    },
  ],
  "/dashboard/profile/login-history-management": [
    {
      title: "Trang chủ",
      link: "/dashboard",
    },
    {
      title: "Hồ sơ",
      link: "/dashboard/profile",
    },
    {
      title: "Quản lý lịch sử người dùng",
      link: "/dashboard/profile/login-history-management",
    },
  ],
  "/personnel/organization-management/employee-position": [
    { title: "Quản lý nhân sự", link: "/personnel" },
    {
      title: "Quản lý cơ cấu tổ chức",
      link: "/personnel/organization-management",
    },
    {
      title: "Phân công vị trí ",
      link: "/personnel/organization-management/employee-position",
    },
  ],
  "/sale/product-management/product-setting": [
    { title: "Trang chủ", link: "/dashboard" },
    {
      title: "Cài đặt thông số",
      link: "/sale/product-management/product-setting",
    },
  ],
  "/sale/product-management/product-setting/units": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Sản phẩm",
      link: "/sale/product",
    },
    {
      title: "Cài đặt thông số",
      link: "/sale/product-management/product-setting",
    },
    {
      title: "Đơn vị sản phẩm",
      link: "/sale/product-management/product-setting/units",
    },
  ],
  "/sale/product-management/product-setting/categories": [
    { title: "Quản lý bán hàng", link: "sale" },
    {
      title: "Sản phẩm",
      link: "/sale/product",
    },
    {
      title: "Cài đặt thông số",
      link: "/sale/product-management/product-setting",
    },
    {
      title: "Ngành hàng sản phẩm",
      link: "/sale/product-management/product-setting/categories",
    },
  ],
  "/sale/product-management/product-setting/classification": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Sản phẩm",
      link: "/sale/product",
    },
    {
      title: "Cài đặt thông số",
      link: "/sale/product-management/product-setting",
    },
    {
      title: "Phân loại sản phẩm",
      link: "/sale/product-management/product-setting/classification",
    },
  ],
  "/personnel/employee-management/employee-list": [
    { title: "Quản lý nhân sự", link: "/personnel" },
    {
      title: "Quản lý nhân viên",
      link: "/personnel/employee-management",
    },
    {
      title: "Danh sách nhân viên",
      link: "/personnel/employee-management/employee-list",
    },
  ],
  "/personnel/organization-management/department-management": [
    {
      title: "Quản lý nhân sự",
      link: "/personnel",
    },
    {
      title: "Quản lý cơ cấu tổ chức",
      link: "/personnel/organization-management/department-management",
    },
    {
      title: "Sơ đồ tổ chức",
      link: "/personnel/organization-management/department-management",
    },
  ],
  // Add more custom mappings as needed
  "/personnel/organization-management/position-management": [
    {
      title: "Quản lý nhân sự",
      link: "/personnel",
    },
    {
      title: "Quản lý cơ cấu tổ chức",
      link: "/personnel/organization-management",
    },
    {
      title: "Quản lý chức danh",
      link: "/personnel/organization-management/position-management",
    },
  ],

  "/sale/customer-management/customer-list": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Quản lý khách hàng",
      link: "/sale/customer-management/customer-list",
    },
  ],
  "/sale/customer-management/customer-rank-management": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Quản lý khách hàng",
      link: "/sale/customer-management",
    },
    {
      title: "Quản lý hạng khách hàng",
      link: "/sale/customer-management/customer-rank-management",
    },
  ],
  "/sale/price-and-discount-management/product-price-management": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Bảng giá và chiết khấu",
      link: "/sale/price-and-discount-management",
    },
    {
      title: "Quản lý giá sản phẩm",
      link: "/sale/price-and-discount-management/product-price-management",
    },
  ],
  "/sale/price-and-discount-management/product-price-management/detail/[id]": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Bảng giá và chiết khấu",
      link: "/sale/price-and-discount-management",
    },
    {
      title: "Quản lý giá sản phẩm",
      link: "/sale/price-and-discount-management/product-price-management",
    },
    {
      title: "Chi tiết giá sản phẩm",
      link: "/sale/price-and-discount-management/product-price-management/detail/[id]",
    },
  ],
  "/sale/price-and-discount-management/product-price-management/history/[id]": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Bảng giá và chiết khấu",
      link: "/sale/price-and-discount-management",
    },
    {
      title: "Quản lý giá sản phẩm",
      link: "/sale/price-and-discount-management/product-price-management",
    },
    {
      title: "Lịch sử giá sản phẩm",
      link: "/sale/price-and-discount-management/product-price-management/history/[id]",
    },
  ],
  "/sale/price-and-discount-management/discount-management": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Bảng giá và chiết khấu",
      link: "/sale/price-and-discount-management",
    },
    {
      title: "Chiết khấu",
      link: "/sale/price-and-discount-management/discount-management",
    },
  ],
  "/sale/customer-management/customer-group-management": [
    { title: "Quản lý bán hàng", link: "/sale" },
    {
      title: "Quản lý khách hàng",
      link: "/sale/customer-management",
    },
    {
      title: "Quản lý nhóm khách hàng",
      link: "/sale/customer-management/customer-group-management",
    },
  ],
  "/sale/product-management/product-list": [
    { title: "Quản lý bán hàng", link: "/sale" },
    { title: "Sản phẩm", link: "/sale/product" },
    {
      title: "Danh sách sản phẩm",
      link: "/sale/product-management/product-list",
    },
  ],
  "/sale/product-management/product-list/upsert": [
    { title: "Quản lý bán hàng", link: "/sale" },
    { title: "Sản phẩm", link: "/sale/product" },
    {
      title: "Danh sách sản phẩm",
      link: "/sale/product-management/product-list",
    },
    { title: "Thêm mới", link: "/sale/product-management/product-list/upsert" },
  ],
  "/sale/product-management/product-list/upsert/combo": [
    { title: "Quản lý bán hàng", link: "/sale" },
    { title: "Sản phẩm", link: "/sale/product" },
    {
      title: "Danh sách sản phẩm",
      link: "/sale/product-management/product-list",
    },
    { title: "Thêm mới", link: "/sale/product-management/product-list/upsert" },
  ],
  "/sale/product-management/product-list/print-labels": [
    { title: "Quản lý bán hàng", link: "/sale" },
    { title: "Sản phẩm", link: "/sale/product" },
    {
      title: "Danh sách sản phẩm",
      link: "/sale/product-management/product-list",
    },
    {
      title: "In mã vạch",
      link: "/sale/product-management/product-list/print-labels",
    },
  ],
  "/sale/promotion-management/discount-management": [
    { title: "Bán hàng", link: "/sale" },
    { title: "Quản lý khuyến mãi", link: "/sale/promotion-management" },
    {
      title: "Quản lý chiếc khấu",
      link: "/sale/promotion-management/discount-management",
    },
  ],
  "/sale/order-management/order-list": [
    { title: "Bán hàng", link: "/sale" },
    {
      title: "Quản lý Đơn hàng Bán",
      link: "/sale/order-management",
    },
    {
      title: "Quản lý đơn hàng",
      link: "/sale/order-management/order-list",
    },
  ],
  "/sale/order-management/create-order": [
    { title: "Bán hàng", link: "/sale" },
    {
      title: "Quản lý đơn hàng",
      link: "/sale/order-management",
    },
    {
      title: "Tạo đơn hàng",
      link: "/sale/order-management/create-order",
    },
  ],
};

export function useBreadcrumbs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const roleNames = useSelector((state: RootState) => state.roleName.roleNames);
  const userNames = useSelector((state: RootState) => state.userName.userNames);
  const customers = useSelector((state: RootState) => state.customer);
  const displayAs = useSelector(
    (state: RootState) => state.customerGroupDetail.displayAs
  );
  const params = useParams();
  const id = params?.id as string;
  const { label: voucherLabel } = useVoucherLabel(id);
  const breadcrumbs = useMemo(() => {
    if (
      pathname.startsWith("/system/role-management/role-list/") &&
      pathname.split("/").length === 5
    ) {
      const roleId = pathname.split("/system/role-management/role-list/")[1];
      const roleName = roleNames[roleId] || "Chi tiết vai trò";
      return [
        { title: "Quản lý hệ thống", link: "/system" },
        {
          title: "Quản lý vai trò",
          link: "/system/role-management",
        },
        {
          title: "Danh sách vai trò",
          link: "/system/role-management/role-list",
        },
        { title: "Quyền của " + roleName, link: pathname },
      ];
    }
    if (
      pathname.startsWith("/sale/promotion-management/promotion-setting/") &&
      pathname.split("/").length === 5
    ) {
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        {
          title: "Quản lý khuyến mãi",
          link: "/sale/promotion-management",
        },
        {
          title: "Thiết lập khuyến mãi",
          link: "/sale/promotion-management/promotion-setting",
        },
        { title: "Chi tiết khuyến mãi", link: pathname },
      ];
    }

    if (
      pathname.startsWith(
        "/system/notification-management/notification-template-management/edit/"
      ) &&
      pathname.split("/").length === 6
    ) {
      const editPath =
        "/system/notification-management/notification-template-management/edit";

      return [
        { title: "Quản lý hệ thống", link: "/system" },
        {
          title: "Quản lý thông báo",
          link: "/system/notification-management",
        },
        {
          title: "Quản lý mẫu thông báo",
          link: "/system/notification-management/notification-template-management",
        },
        { title: "Cập nhật", link: editPath },
      ];
    }

    if (
      pathname.startsWith(
        "/personnel/organization-management/position-management/"
      )
    ) {
      const segments = pathname.split("/").filter(Boolean);
      const action = segments[3]; // create | edit
      return [
        { title: "Trang chủ", link: "/dashboard" },
        {
          title: "Quản lý cơ cấu tổ chức",
          link: "/personnel/organization-management/department-management",
        },
        {
          title: "Quản lý chức danh",
          link: "/personnel/organization-management/position-management",
        },

        {
          title:
            action === "create" ? "Thêm mới chức danh" : "Chỉnh sửa chức danh",
          link: pathname,
        },
      ];
    }

    if (
      pathname.startsWith(
        "/system/user-management/user-device-management/user-device/"
      )
    ) {
      const email =
        pathname.split(
          "/system/user-management/user-device-management/user-device/"
        )[1] || "";
      return [
        { title: "Quản lý hệ thống", link: "/system" },
        {
          title: "Quản lý người dùng",
          link: "/system/user-management",
        },
        {
          title: "Quản lý thiết bị",
          link: "/system/user-management/user-device-management",
        },
        {
          title: `Thiết bị của ${email}`,
          link: pathname,
        },
      ];
    }

    if (
      pathname.startsWith("/system/setting-management/code-type-management/") &&
      pathname.split("/").length === 6
    ) {
      const encodedName =
        pathname
          .split("/system/setting-management/code-type-management/")[1]
          ?.split("?")[0] || "";

      const codeTypeName = decodeURIComponent(encodedName);

      return [
        { title: "Quản lý hệ thống", link: "/system" },
        {
          title: "Quản lý cài đặt",
          link: "/system/setting-management",
        },
        {
          title: "Quản lý Code & Code Type",
          link: "/system/setting-management/code-type-management",
        },
        {
          title: codeTypeName,
          link: pathname,
        },
      ];
    }

    if (pathname.startsWith("/dashboard/user-session-management/")) {
      const userId = pathname.split("/dashboard/user-session-management/")[1];
      const displayName = userNames[userId] || userId;

      return [
        { title: "Trang chủ", link: "/dashboard" },
        {
          title: "Quản lý phiên đăng nhập",
          link: "/dashboard/user-session-management",
        },
        { title: `${displayName}`, link: pathname },
      ];
    }

    if (
      pathname.startsWith("/personnel/employee-management/employee-list/") &&
      pathname.split("/").length === 5
    ) {
      return [
        { title: "Quản lý nhân sự", link: "/personnel" },
        {
          title: "Quản lý nhân viên",
          link: "/personnel/employee-management",
        },
        {
          title: "Danh sách nhân viên",
          link: "/personnel/employee-management/employee-list",
        },
      ];
    }

    // Special case: Edit product uses create page with ?editId
    const editId = searchParams.get("editId");
    if (
      editId &&
      (pathname === "/sale/product-management/product-list/upsert" ||
        pathname === "/sale/product-management/product-list/upsert/combo")
    ) {
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        { title: "Sản phẩm", link: "/sale/product" },
        {
          title: "Danh sách sản phẩm",
          link: "/sale/product-management/product-list",
        },
        { title: "Chỉnh sửa", link: pathname },
      ];
    }

    if (routeMapping[pathname]) {
      const mapped = routeMapping[pathname];
      if (pathname.startsWith("/system")) {
        return [{ title: "Quản lý hệ thống", link: "/system" }, ...mapped];
      }
      return mapped;
    }

    if (
      pathname.startsWith(
        "/sale/price-and-discount-management/product-price-management/detail/"
      )
    ) {
      const parts = pathname.split("/").filter(Boolean);
      const noIdLink = `/${parts.slice(0, parts.length - 1).join("/")}`;
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        {
          title: "Bảng giá và chiết khấu",
          link: "/sale/price-and-discount-management",
        },
        {
          title: "Quản lý giá sản phẩm",
          link: "/sale/price-and-discount-management/product-price-management",
        },
        { title: "Chi tiết giá sản phẩm", link: noIdLink },
      ];
    }

    if (
      pathname.startsWith(
        "/sale/price-and-discount-management/product-price-management/history/"
      )
    ) {
      const parts = pathname.split("/").filter(Boolean);
      const noIdLink = `/${parts.slice(0, parts.length - 1).join("/")}`;
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        {
          title: "Bảng giá và chiết khấu",
          link: "/sale/price-and-discount-management",
        },
        {
          title: "Quản lý giá sản phẩm",
          link: "/sale/price-and-discount-management/product-price-management",
        },
        { title: "Lịch sử giá sản phẩm", link: noIdLink },
      ];
    }

    if (pathname.startsWith("/sale/customer-management/customer-list/")) {
      const customerId = pathname.split(
        "/sale/customer-management/customer-list/"
      )[1];
      const customer = customers.customer.find(
        (customer) => customer.id === customerId
      );
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        {
          title: "Quản lý khách hàng",
          link: "/sale/customer-management/customer-list",
        },
        { title: customer?.name || "Chi tiết khách hàng", link: pathname },
      ];
    }

    if (pathname.startsWith("/sale/customer-management/order-detail/")) {
      const orderId = pathname.split(
        "/sale/customer-management/order-detail/"
      )[1];
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        {
          title: "Quản lý khách hàng",
          link: "/sale/customer-management/customer-list",
        },
        {
          title: "Chi tiết đơn hàng",
          link: "/sale/customer-management/order-detail",
        },
        { title: orderId || "Chi tiết đơn hàng", link: pathname },
      ];
    }
    if (
      pathname.startsWith(
        "/sale/customer-management/customer-group-management/"
      ) &&
      pathname.split("/").length === 5
    ) {
      const id = pathname.split(
        "/sale/customer-management/customer-group-management/"
      )[1];
      const groupName = displayAs[id] || id;
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        { title: "Quản lý khách hàng", link: "/sale/customer-management" },
        {
          title: "Quản lý nhóm khách hàng",
          link: "/sale/customer-management/customer-group-management",
        },
        { title: groupName, link: pathname },
      ];
    }

    if (
      pathname.startsWith(
        "/sale/customer-management/customer-rank-management/"
      ) &&
      pathname.split("/").length === 5
    ) {
      const id = pathname.split(
        "/sale/customer-management/customer-rank-management/"
      )[1];
      const rankTitle = searchParams.get("title") || id;
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        { title: "Quản lý khách hàng", link: "/sale/customer-management" },
        {
          title: "Quản lý hạng khách hàng",
          link: "/sale/customer-management/customer-rank-management",
        },
        { title: rankTitle, link: pathname },
      ];
    }

    if (
      pathname.startsWith("/sale/promotion-management/voucher-management/") &&
      pathname.split("/").length === 5
    ) {
      const titleParam = voucherLabel || id;
      return [
        { title: "Quản lý bán hàng", link: "/sale" },
        {
          title: "Quản lý khuyến mãi",
          link: "/sale/promotion-management",
        },
        {
          title: "Quản lý phiếu giảm giá",
          link: "/sale/promotion-management/voucher-management",
        },
        {
          title: titleParam,
          link: `/sale/promotion-management/voucher-management/${id}`,
        },
      ];
    }

    const segments = pathname
      .split("/")
      .filter(Boolean)
      .filter((segment) => segment !== "undefined");
    return segments.map((segment, index) => {
      const path = `/${segments.slice(0, index + 1).join("/")}`;
      const viMap: Record<string, string> = {
        dashboard: "Trang chủ",
        employee: "Nhân viên",
        product: "Sản phẩm",
        personnel: "Quản lý nhân sự",
        "organization-management": "Quản lý cơ cấu tổ chức",
        "position-management": "Quản lý chức danh",
        create: "Thêm mới",
        "user-device-management": "Quản lý thiết bị người dùng",
        "user-session-management": "Lịch sử hoạt động",
        "role-management": "Quản lý vai trò",
        "function-management": "Quản lý chức năng",
        "user-management": "Quản lý người dùng",
        "notification-management": "Quản lý thông báo",
        "notification-setting": "Cài đặt thông báo",
        "notification-template-management": "Quản lý mẫu thông báo",
        "push-notification": "Quản lý gửi thông báo",
        "setting-management": "Quản lý cài đặt",
        "system-setting": "Cài đặt hệ thống",
        "module-setting": "Cài đặt Module",
        "user-setting": "Cài đặt người dùng",
        "code-type-management": "Quản lý Code & Code Type",
        profile: "Hồ sơ",
        "device-management": "Quản lý thiết bị",
        "system-management": "Quản lý hệ thống",
        "login-history-management": "Quản lý lịch sử đăng nhập",
        edit: "Cập nhật",
        add: "Thêm mới",
      };
      return {
        title:
          viMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1),
        link: path,
      };
    });
  }, [
    pathname,
    roleNames,
    userNames,
    customers,
    displayAs,
    searchParams,
    voucherLabel,
    id,
  ]);

  return breadcrumbs;
}
