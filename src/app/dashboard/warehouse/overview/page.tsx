"use client";

import PageContainer from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import {
  Boxes,
  PackageOpen,
  PackageCheck,
  ArrowRightLeft,
  WrenchIcon,
  Wrench,
  Calculator,
  BarChart3,
  Clock,
  Package,
  FolderTree,
  Warehouse,
  Layers,
  Building2,
  FolderGit2,
  FileSpreadsheet,
  Users,
  Settings,
} from "lucide-react";
import Link from "next/link";

const functions = [
  {
    title: "Phiếu nhập kho",
    icon: <PackageCheck className="w-6 h-6" />,
    href: "/warehouse/goods-receipt",
  },
  {
    title: "Phiếu xuất kho",
    icon: <PackageOpen className="w-6 h-6" />,
    href: "/warehouse/goods-issue",
  },
  {
    title: "Phiếu xuất điều chuyển kho",
    icon: <ArrowRightLeft className="w-6 h-6" />,
    href: "/warehouse/transfer",
  },
  {
    title: "Phiếu xuất công cụ dụng cụ",
    icon: <WrenchIcon className="w-6 h-6" />,
    href: "/warehouse/tools-issue",
  },
  {
    title: "Phiếu tháo dỡ lắp ráp",
    icon: <Wrench className="w-6 h-6" />,
    href: "/warehouse/assembly",
  },
  {
    title: "Tính giá trung bình tháng",
    icon: <Calculator className="w-6 h-6" />,
    href: "/warehouse/monthly-average-price",
  },
  {
    title: "Tính giá bình quân di động",
    icon: <BarChart3 className="w-6 h-6" />,
    href: "/warehouse/moving-average-price",
  },
  {
    title: "Tính giá nhập trước xuất trước",
    icon: <Clock className="w-6 h-6" />,
    href: "/warehouse/fifo",
  },
  {
    title: "Hàng hóa, vật tư",
    icon: <Package className="w-6 h-6" />,
    href: "/warehouse/items",
  },
  {
    title: "Nhóm hàng hóa, vật tư",
    icon: <FolderTree className="w-6 h-6" />,
    href: "/warehouse/item-categories",
  },
  {
    title: "Kho hàng",
    icon: <Warehouse className="w-6 h-6" />,
    href: "/warehouse/warehouses",
  },
  {
    title: "Lô hàng",
    icon: <Layers className="w-6 h-6" />,
    href: "/warehouse/lots",
  },
  {
    title: "Công trình",
    icon: <Building2 className="w-6 h-6" />,
    href: "/warehouse/projects",
  },
  {
    title: "Nhóm hợp đồng",
    icon: <FolderGit2 className="w-6 h-6" />,
    href: "/warehouse/contract-groups",
  },
  {
    title: "Hợp đồng",
    icon: <FileSpreadsheet className="w-6 h-6" />,
    href: "/warehouse/contracts",
  },
  {
    title: "Bộ phận sử dụng công cụ",
    icon: <Users className="w-6 h-6" />,
    href: "/warehouse/departments",
  },
  {
    title: "Khai báo tham số hệ thống",
    icon: <Settings className="w-6 h-6" />,
    href: "/warehouse/settings",
  },
];

export default function WarehousePage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-8">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Boxes className="w-8 h-8" />
          Quản lý kho
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {functions.map((func, index) => (
            <Link key={index} href={func.href}>
              <Card className="p-4 cursor-pointer transition-colors hover:bg-accent ">
                <div className="flex items-center gap-3">
                  {func.icon}
                  <span className="font-medium">{func.title}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
