"use client";

import { Card } from "@/components/ui/card";
import {
  Package,
  FolderTree,
  Warehouse,
  Layers,
  Building2,
  FolderGit2,
  FileSpreadsheet,
  Users,
  Settings,
  FileBarChart,
} from "lucide-react";
import Link from "next/link";

const reports = [
  {
    title: "Báo cáo hàng hóa, vật tư",
    description: "Xem và xuất báo cáo về tình trạng hàng hóa, vật tư",
    icon: <Package className="w-6 h-6" />,
    href: "/report/items",
  },
  {
    title: "Báo cáo nhóm hàng hóa, vật tư",
    description: "Thống kê theo nhóm hàng hóa, vật tư",
    icon: <FolderTree className="w-6 h-6" />,
    href: "/report/item-categories",
  },
  {
    title: "Báo cáo kho hàng",
    description: "Báo cáo tổng quan về tình trạng các kho hàng",
    icon: <Warehouse className="w-6 h-6" />,
    href: "/report/warehouses",
  },
  {
    title: "Báo cáo lô hàng",
    description: "Thống kê và theo dõi các lô hàng",
    icon: <Layers className="w-6 h-6" />,
    href: "/report/lots",
  },
  {
    title: "Báo cáo công trình",
    description: "Báo cáo chi tiết về các công trình",
    icon: <Building2 className="w-6 h-6" />,
    href: "/report/projects",
  },
  {
    title: "Báo cáo nhóm hợp đồng",
    description: "Thống kê theo nhóm hợp đồng",
    icon: <FolderGit2 className="w-6 h-6" />,
    href: "/report/contract-groups",
  },
  {
    title: "Báo cáo hợp đồng",
    description: "Báo cáo chi tiết về các hợp đồng",
    icon: <FileSpreadsheet className="w-6 h-6" />,
    href: "/report/contracts",
  },
  {
    title: "Báo cáo bộ phận sử dụng công cụ",
    description: "Thống kê việc sử dụng công cụ theo bộ phận",
    icon: <Users className="w-6 h-6" />,
    href: "/report/departments",
  },
  {
    title: "Báo cáo tham số hệ thống",
    description: "Báo cáo cấu hình và tham số hệ thống",
    icon: <Settings className="w-6 h-6" />,
    href: "/report/settings",
  },
];

export default function ReportPage() {
  return (
    <div className="container mx-auto min-w-full p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileBarChart className="w-8 h-8" />
          Báo cáo quản lý
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report, index) => (
          <Link key={index} href={report.href} className="block">
            <Card className="p-6 rounded-lg border shadow-sm transition-shadow hover:bg-accent  cursor-pointer ">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-2 rounded-lg bg-primary-50">
                  {report.icon}
                </div>
                <h3 className="font-semibold text-lg">{report.title}</h3>
              </div>
              <p className="text-gray-600 text-sm">{report.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
