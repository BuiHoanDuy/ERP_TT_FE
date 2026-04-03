"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { UserDeviceStats } from "@/types/user-device";
import { CellAction } from "./cell-aciton";
import { Text, Mail, Smartphone } from "lucide-react";
import { CATEGORY_OPTIONS } from "./options";
import { statusCode } from "@/constants/code";
import { getStatusStyle } from "@/utils/common";

export const createColumns = (
  pageNum: number = 1,
  pageSize: number = 10,
  onManage?: (user: UserDeviceStats) => void
): ColumnDef<UserDeviceStats, any>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
    enableHiding: false,
  },
  {
    accessorKey: "DisplayName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="TÊN HIỂN THỊ" />
    ),
    cell: ({ cell }) => {
      const displayName = cell.getValue<UserDeviceStats["DisplayName"]>() || "";
      const shortName =
        displayName.length > 50
          ? displayName.slice(0, 50) + "..."
          : displayName;

      return (
        <div
          className="truncate max-w-[300px] whitespace-nowrap overflow-hidden"
          title={displayName}
        >
          {shortName}
        </div>
      );
    },
    enableGlobalFilter: true,
    enableSorting: true,
    meta: {
      label: "Tên hiển thị",
      placeholder: "Tìm kiếm tên hiển thị...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "Email",
    accessorKey: "Email",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="EMAIL" />
    ),
    cell: ({ cell }) => {
      const email = cell.getValue<UserDeviceStats["Email"]>() || "";
      const shortEmail = email.length > 50 ? email.slice(0, 50) + "..." : email;

      return (
        <div
          className="truncate max-w-[300px] whitespace-nowrap overflow-hidden"
          title={email}
        >
          {shortEmail}
        </div>
      );
    },
    meta: {
      label: "Email",
      placeholder: "Tìm kiếm tên, email",
      variant: "text",
      icon: Mail as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableColumnFilter: true,
  },
  {
    accessorKey: "TotalDevice",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="SỐ THIẾT BỊ" />
    ),
    cell: ({ cell }) => (
      <div className="text-left font-medium">
        {cell.getValue<UserDeviceStats["TotalDevice"]>()}
      </div>
    ),
    enableSorting: false,
    meta: {
      label: "Số thiết bị",
      placeholder: "Tìm kiếm số thiết bị...",
      variant: "text",
      icon: Smartphone as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "status",
    accessorKey: "Status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="TRẠNG THÁI" />
    ),
    cell: ({ cell }) => {
      const status = cell.getValue<UserDeviceStats["Status"]>();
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
    enableSorting: false,
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: CATEGORY_OPTIONS,
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <CellAction data={row.original} onManage={onManage} />,
    // enableHiding: false,
    meta: {
      label: "Thao tác",
    },
  },
];

export const columns = createColumns(1, 10);
