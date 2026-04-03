"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Device } from "@/types/device";
import { Smartphone, Monitor, Globe, Calendar, Clock } from "lucide-react";
import { getStatusStyle } from "@/utils/common";
import { CellAction } from "./cell-actions";
import dayjs from "dayjs";
import { safeLocalStorage } from "@/utils/localStorage";

export const createColumns = (
  onRevoke?: (device: Device) => void,
  onEdit?: (device: Device) => void
): ColumnDef<Device, any>[] => [
  {
    id: "deviceType",
    accessorKey: "deviceType",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="LOẠI THIẾT BỊ" />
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
    enableColumnFilter: true,
    enableSorting: false,
    meta: {
      label: "Loại thiết bị",
      variant: "multiSelect",
      options: [
        { label: "Mobile", value: "Mobile" },
        { label: "PC", value: "PC" },
      ],
    },
  },
  {
    id: "appName",
    accessorKey: "appName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="TÊN ỨNG DỤNG" />
    ),
    cell: ({ cell }) => {
      const deviceId = safeLocalStorage.getItem("deviceId");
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
            {deviceId === cell.row.original.deviceId ? (
              <>
                <span>{shortName}</span>
                <Badge variant="destructive" className="bg-primary text-white">
                  <span className="text-xs">Thiết bị này</span>
                </Badge>
              </>
            ) : (
              <span>{shortName}</span>
            )}
          </div>
        </div>
      );
    },
    enableGlobalFilter: true,
    enableSorting: true,
    meta: {
      label: "Tên ứng dụng",
      placeholder: "Tìm kiếm tên ứng dụng...",
      variant: "text",
      icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "status",
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="TRẠNG THÁI" />
    ),
    cell: ({ cell }) => {
      const status = cell.getValue<string>();
      const color = getStatusStyle(status);
      return (
        <Badge
          variant="outline"
          className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
        >
          {status === "ACT" ? "Được tin cậy" : "Không được tin cậy"}
        </Badge>
      );
    },
    enableColumnFilter: true,
    enableSorting: true,
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: [
        { label: "Được tin cậy", value: "ACT" },
        { label: "Không được tin cậy", value: "INA" },
      ],
    },
  },
  {
    id: "lastAccessedOn",
    accessorKey: "lastAccessedOn",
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
    id: "createdOn",
    accessorKey: "createdOn",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="NGÀY TRUY CẬP ĐẦU TIÊN" />
    ),
    cell: ({ cell }) => {
      const createdOn = cell.getValue<string>();
      return (
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          <span>{dayjs(createdOn).format("HH:mm DD/MM/YYYY")}</span>
        </div>
      );
    },
    enableSorting: true,
    meta: {
      label: "Ngày truy cập đầu tiên",
    },
  },
  {
    id: "actions",
    header: "THAO TÁC",
    cell: ({ row }) => (
      <CellAction data={row.original} onRevoke={onRevoke} onEdit={onEdit} />
    ),
    enableHiding: false,
    meta: {
      label: "Thao tác",
    },
  },
];

export const columns = createColumns();
