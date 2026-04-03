"use client";

import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Clock, Globe, Text } from "lucide-react";
import { CellAction } from "./cell-action";
import { UserSession } from "@/types/user-sessions";
import dayjs from "dayjs";
import { Badge } from "@/components/ui/badge";
import { statusCode } from "@/constants/code";
import { getStatusStyle } from "@/utils";
import { CATEGORY_OPTIONS } from "./options";
import { DeviceTypeIcon } from "@/components/icons/device-icons";
import { safeLocalStorage } from "@/utils/localStorage";

export const createColumns = (
  pageNum: number,
  pageSize: number
): ColumnDef<UserSession>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "CreatedOn",
    accessorKey: "createdOn",
    header: ({ column }: { column: Column<UserSession, unknown> }) => (
      <DataTableColumnHeader column={column} title="THỜI GIAN" />
    ),
    cell: ({ cell }) => {
      const raw = cell.getValue<UserSession["createdOn"]>();
      return (
        <div className="text-balance flex items-center gap-2">
          <Clock className="w-4 h-4" />
          {raw ? dayjs(raw).format("HH:mm DD/MM/YYYY") : "N/A"}
        </div>
      );
    },
    meta: {
      label: "Ngày tạo",
      placeholder: "Tìm kiếm...",
      variant: "text",
    },
  },
  {
    id: "DeviceInfo",
    accessorKey: "deviceType",
    header: ({ column }: { column: Column<UserSession, unknown> }) => (
      <DataTableColumnHeader column={column} title="THIẾT BỊ" />
    ),
    cell: ({ cell, row }) => {
      const deviceType = cell.getValue<UserSession["deviceType"]>();
      let isCurrentDevice = false;
      try {
        const currentDeviceId = safeLocalStorage.getItem("deviceId");
        isCurrentDevice =
          !!currentDeviceId && row.original.deviceId === currentDeviceId;
      } catch (_) {
        isCurrentDevice = false;
      }
      return (
        <div className="flex items-center gap-2">
          <DeviceTypeIcon type={deviceType} />
          {deviceType}

          {isCurrentDevice && (
            <Badge variant="secondary" className="px-2 py-0.5">
              thiết bị này
            </Badge>
          )}
        </div>
      );
    },
    meta: {
      label: "Thiết bị",
      variant: "text",
    },
  },
  {
    id: "IpAddress",
    accessorKey: "ipAddress",
    header: ({ column }: { column: Column<UserSession, unknown> }) => (
      <DataTableColumnHeader column={column} title="ĐỊA CHỈ IP" />
    ),
    meta: {
      label: "Địa chỉ IP",
      variant: "text",
    },
    cell: ({ cell }) => {
      const ipAddress = cell.getValue<UserSession["ipAddress"]>();

      return <div className="text-balance">{ipAddress || "N/A"}</div>;
    },
  },
  {
    id: "Browser",
    accessorKey: "appName",
    header: "TRÌNH DUYỆT",
    cell: ({ cell }) => {
      const count = cell.getValue<UserSession["appName"]>();
      return (
        <div className="text-left flex items-center gap-2">
          <Globe className="w-4 h-4" />
          {count ?? 0}
        </div>
      );
    },
    meta: {
      label: "Trình duyệt",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableSorting: true,
  },
  {
    id: "status",
    accessorKey: "status",
    header: "TRẠNG THÁI",
    cell: ({ cell }) => {
      const status = cell.getValue<UserSession["status"]>();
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
    enableSorting: true,
    enableColumnFilter: true,
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: CATEGORY_OPTIONS,
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <CellAction data={row.original} />,
  },
];

export const columns = createColumns(1, 10);
