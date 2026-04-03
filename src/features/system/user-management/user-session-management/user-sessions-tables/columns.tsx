"use client";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text } from "lucide-react";
import { CellAction } from "./cell-action";
import { CATEGORY_OPTIONS } from "./options";
import { statusCode } from "@/constants/code";
import { getStatusStyle } from "@/utils";
import { Session } from "@/types/user-sessions";

export const createColumns = (
  pageNum: number,
  pageSize: number
): ColumnDef<Session>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "displayName",
    accessorKey: "displayName",
    header: ({ column }: { column: Column<Session, unknown> }) => (
      <DataTableColumnHeader column={column} title="TÊN HIỂN THỊ" />
    ),
    cell: ({ cell }) => {
      const displayName = cell.getValue<Session["displayName"]>();
      return <div className="text-balance">{displayName || "N/A"}</div>;
    },
    meta: {
      label: "Tên hiển thị",
      placeholder: "Tìm kiếm...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableColumnFilter: true,
    enableSorting: true,
  },
  {
    id: "email",
    accessorKey: "email",
    header: ({ column }: { column: Column<Session, unknown> }) => (
      <DataTableColumnHeader column={column} title="EMAIL" />
    ),
    cell: ({ cell }) => <div>{cell.getValue<Session["email"]>()}</div>,
    enableSorting: true,
    meta: {
      label: "Email",
      variant: "text",
    },
  },
  {
    id: "status",
    accessorKey: "activeSessions",
    header: "TRẠNG THÁI",
    cell: ({ cell }) => {
      const activeSessions = cell.getValue<Session["activeSessions"]>();
      const status = activeSessions > 0 ? "ACT" : "INA";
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
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: CATEGORY_OPTIONS,
    },
    enableColumnFilter: true,
    enableSorting: true,
  },
  {
    id: "TotalSessions",
    accessorKey: "totalSessions",
    header: "TỔNG PHIÊN",
    cell: ({ cell }) => {
      const count = cell.getValue<Session["totalSessions"]>();
      return <div className="text-left">{count ?? 0}</div>;
    },
    meta: {
      label: "Tổng phiên",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableSorting: true,
  },
  {
    id: "actions",
    cell: ({ row }) => <CellAction data={row.original} />,
  },
];

export const columns = createColumns(1, 10);
