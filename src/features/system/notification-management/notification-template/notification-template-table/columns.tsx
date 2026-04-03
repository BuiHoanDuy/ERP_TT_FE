import { NotificationTemplate } from "@/types/notification";
import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import dayjs from "dayjs";
import { CellAction } from "./cell-action";
import { Text } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getStatusStyle } from "@/utils";
import { statusCode } from "@/constants/code";
import {
  NOTIFICATION_TYPE_OPTIONS,
  NOTIFICATION_LANGUAGE_OPTIONS,
  NOTIFICATION_CATEGORY_OPTIONS,
  NOTIFICATION_STATUS_OPTIONS,
} from "./options";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  onEdit?: (template: NotificationTemplate) => void,
  onDelete?: (template: NotificationTemplate) => void
): ColumnDef<NotificationTemplate>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "Name",
    accessorKey: "Name",
    header: ({ column }: { column: Column<NotificationTemplate, unknown> }) => (
      <DataTableColumnHeader column={column} title="TÊN THÔNG BÁO" />
    ),
    cell: ({ cell }) => {
      const name = cell.getValue<NotificationTemplate["Name"]>() || "";
      const shortName = name.length > 50 ? name.slice(0, 50) + "..." : name;

      return (
        <div
          className="truncate max-w-[300px] whitespace-nowrap overflow-hidden"
          title={name}
        >
          {shortName}
        </div>
      );
    },
    meta: {
      label: "Tên thông báo",
      placeholder: "Tìm kiếm tên thông báo...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableColumnFilter: true,
    enableGlobalFilter: true,
  },
  {
    id: "type",
    accessorKey: "TypeDisplayAs",
    header: ({ column }: { column: Column<NotificationTemplate, unknown> }) => (
      <DataTableColumnHeader column={column} title="PHÂN LOẠI" />
    ),
    cell: ({ cell, row }) => {
      const typeDisplayAs =
        cell.getValue<NotificationTemplate["TypeDisplayAs"]>();
      const type = row.original.Type;
      return <div className="text-left">{typeDisplayAs || type}</div>;
    },
    enableColumnFilter: true,
    meta: {
      label: "Phân loại",
      variant: "multiSelect",
      options: NOTIFICATION_TYPE_OPTIONS,
    },
  },
  {
    id: "language",
    accessorKey: "DisplayAs",
    header: ({ column }: { column: Column<NotificationTemplate, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGÔN NGỮ" />
    ),
    cell: ({ cell }) => {
      const displayAs = cell.getValue<NotificationTemplate["DisplayAs"]>();
      return <div className="text-left">{displayAs}</div>;
    },
    enableColumnFilter: true,
    meta: {
      label: "Ngôn ngữ",
      variant: "multiSelect",
      options: NOTIFICATION_LANGUAGE_OPTIONS,
    },
  },
  {
    id: "notiCategory",
    accessorKey: "CategoryDisplayAs",
    header: ({ column }: { column: Column<NotificationTemplate, unknown> }) => (
      <DataTableColumnHeader column={column} title="LOẠI THÔNG BÁO" />
    ),
    cell: ({ cell, row }) => {
      const categoryDisplayAs =
        cell.getValue<NotificationTemplate["CategoryDisplayAs"]>();
      const category = row.original.NotiCategory;
      return <div className="text-left">{categoryDisplayAs || category}</div>;
    },
    enableColumnFilter: true,
    meta: {
      label: "Loại thông báo",
      variant: "multiSelect",
      options: NOTIFICATION_CATEGORY_OPTIONS,
    },
  },
  {
    id: "status",
    accessorKey: "Status",
    header: "TRẠNG THÁI",
    cell: ({ cell }) => {
      const currentStatus = cell.getValue<NotificationTemplate["Status"]>();
      const color = getStatusStyle(currentStatus || "");
      return (
        <Badge
          variant="outline"
          className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
        >
          {statusCode[currentStatus as keyof typeof statusCode] ||
            "Không xác định"}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: NOTIFICATION_STATUS_OPTIONS,
    },
  },
  {
    id: "CreatedOn",
    accessorKey: "CreatedOn",
    header: ({ column }: { column: Column<NotificationTemplate, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGÀY TẠO" />
    ),
    cell: ({ cell }) => {
      const createdOn = cell.getValue<NotificationTemplate["CreatedOn"]>();
      return (
        <div className="text-left">{dayjs(createdOn).format("DD/MM/YYYY")}</div>
      );
    },
    meta: {
      label: "Ngày tạo",
      placeholder: "Tìm kiếm ngày tạo...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <CellAction data={row.original} onEdit={onEdit} onDelete={onDelete} />
    ),
  },
];

export const columns = createColumns(1, 10);
