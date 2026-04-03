"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Notification } from "@/types/notification";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export const columns: ColumnDef<Notification>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "title",
    header: "Thông báo",
    cell: ({ row }) => {
      const notification = row.original;
      return (
        <div
          className={cn(
            "flex items-center gap-2",
            !notification.isRead && "font-bold"
          )}
        >
          {!notification.isRead && (
            <div className="h-2 w-2 rounded-full bg-blue-500"></div>
          )}
          <span>{notification.title}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: "Loại",
    cell: ({ row }) => {
      const notification = row.original;
      let badgeVariant: "default" | "secondary" | "destructive" | "outline" =
        "default";
      if (notification.type === "news") badgeVariant = "secondary";
      if (notification.type === "promotion") badgeVariant = "destructive";
      return (
        <Badge variant={badgeVariant}>
          {notification.type == "system"
            ? "Hệ thống"
            : notification.type == "news"
              ? "Tin tức"
              : "Khuyến mãi"}
        </Badge>
      );
    },
    meta: {
      label: "Loại",
      variant: "select",
      options: [
        { label: "Hệ thống", value: "system" },
        { label: "Tin tức", value: "news" },
        { label: "Khuyến mãi", value: "promotion" },
      ],
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    accessorKey: "createdAt",
    header: "Ngày",
    cell: ({ row }) => {
      return (
        <span>
          {format(new Date(row.original.createdAt), "dd/MM/yyyy HH:mm")}
        </span>
      );
    },
  },
];
