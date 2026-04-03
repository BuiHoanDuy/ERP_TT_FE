"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Smartphone, Monitor, Globe, Clock } from "lucide-react";
import { statusCode } from "@/constants/code";
import { getStatusStyle } from "@/utils/common";
import { CellAction } from "./cell-action";
import dayjs from "dayjs";
import { HistoryDevice } from "@/types/user-device";
import { CATEGORY_OPTIONS } from "./options";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  onRevoke?: (device: HistoryDevice) => void
): ColumnDef<HistoryDevice, any>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "DeviceType",
    accessorKey: "DeviceType",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="THIẾT BỊ" />
    ),
    cell: ({ cell }) => {
      const deviceType = cell.getValue<string>();
      const IconComponent = deviceType === "Mobile" ? Smartphone : Monitor;
      return (
        <div className="flex items-center gap-2">
          <IconComponent className="w-4 h-4" />
          <span>{deviceType}</span>
        </div>
      );
    },
    enableSorting: true,
    enableColumnFilter: true,
    enableGlobalFilter: true,
    meta: {
      label: "Loại Thiết Bị",
      placeholder: "Tìm kiếm...",
      variant: "text",
      icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "AppName",
    accessorKey: "AppName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="TRÌNH DUYỆT" />
    ),
    cell: ({ cell }) => {
      const appName = cell.getValue<string>();
      const shortName =
        appName.length > 30 ? appName.slice(0, 30) + "..." : appName;
      return (
        <div
          className="truncate max-w-[250px] whitespace-nowrap overflow-hidden"
          title={appName}
        >
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            <span>{shortName}</span>
          </div>
        </div>
      );
    },
    enableSorting: true,
    enableGlobalFilter: true,
    meta: {
      label: "Trình duyệt",
      placeholder: "Tìm kiếm tên ứng dụng...",
      variant: "text",
      icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "LastAccessedOn",
    accessorKey: "LastAccessedOn",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="TRUY CẬP CUỐI" />
    ),
    cell: ({ cell }) => {
      const lastAccessedOn = cell.getValue<string | null>();
      return (
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>
            {lastAccessedOn
              ? dayjs(lastAccessedOn).format("HH:mm DD/MM/YYYY")
              : "Chưa truy cập"}
          </span>
        </div>
      );
    },
    enableSorting: true,
    meta: {
      label: "Truy cập cuối",
    },
  },
  {
    id: "IpAddress",
    accessorKey: "IpAddress",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="ĐỊA CHỈ IP" />
    ),
    cell: ({ cell }) => {
      const ip = cell.getValue<string>();
      return (
        <div className="flex items-center gap-2">
          <span>{ip || "Không xác định"}</span>
        </div>
      );
    },
    enableSorting: true,
    meta: {
      label: "Địa chỉ IP",
    },
  },
  {
    id: "Status",
    accessorKey: "Status",
    header: "TRẠNG THÁI",
    cell: ({ cell }) => {
      const status = cell.getValue<string>();
      const color = getStatusStyle(status);
      return (
        <Badge
          variant="outline"
          className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
        >
          {statusCode[status as keyof typeof statusCode] || "Không xác định"}
        </Badge>
      );
    },
    enableColumnFilter: true,
    enableSorting: true,
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: CATEGORY_OPTIONS,
      icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "actions",
    header: "THAO TÁC",
    cell: ({ row }) => <CellAction data={row.original} onRevoke={onRevoke} />,
    enableHiding: false,
    meta: {
      label: "Thao tác",
    },
  },
];

export const columns = createColumns(1, 10);
