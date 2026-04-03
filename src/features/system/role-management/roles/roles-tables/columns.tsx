"use client";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text } from "lucide-react";
import dayjs from "dayjs";
import { CellAction } from "./cell-action";
import { CATEGORY_OPTIONS } from "./options";
import { statusCode } from "@/constants/code";
import { getStatusStyle } from "@/utils";
import { Role } from "@/types/role";
export const createColumns = (
  pageNum: number,
  pageSize: number,
  onEdit?: (role: Role) => void,
  onDelete?: (role: Role) => void,
  onEditRole?: (role: Role) => void
): ColumnDef<Role>[] => [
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
    accessorKey: "name",
    header: ({ column }: { column: Column<Role, unknown> }) => (
      <DataTableColumnHeader column={column} title="TÊN VAI TRÒ" />
    ),
    cell: ({ cell }) => (
      <div className="text-balance">{cell.getValue<Role["name"]>()}</div>
    ),
    meta: {
      label: "Tên vai trò",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "Description",
    accessorKey: "description",
    header: ({ column }: { column: Column<Role, unknown> }) => (
      <DataTableColumnHeader column={column} title="Mô tả" />
    ),
    cell: ({ cell }) => <div>{cell.getValue<Role["description"]>()}</div>,
    meta: {
      label: "Mô tả",
      placeholder: "Tìm kiếm...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableColumnFilter: true,
  },
  {
    id: "status",
    accessorKey: "status",
    header: "TRẠNG THÁI",
    cell: ({ cell }) => {
      const currentStatus = cell.getValue<Role["status"]>();
      const color = getStatusStyle(currentStatus);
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
      options: CATEGORY_OPTIONS,
    },
  },
  {
    id: "userCount",
    accessorKey: "userCount",
    header: "SỐ NGƯỜI DÙNG",
    cell: ({ cell }) => {
      const count = cell.getValue<Role["userCount"]>();
      return <div className="text-left">{count ?? 0}</div>;
    },
    meta: {
      label: "Số người dùng",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableSorting: true,
  },

  {
    id: "CreatedOn",
    accessorKey: "createdOn",
    cell: ({ cell }) => {
      const createdOn = cell.getValue<Role["createdOn"]>();
      return <div>{dayjs(createdOn).format("DD/MM/YYYY")}</div>;
    },
    header: ({ column }: { column: Column<Role, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGÀY TẠO" />
    ),
    meta: {
      label: "Ngày tạo",
      variant: "date",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <CellAction
        data={row.original}
        onEdit={onEdit}
        onDelete={onDelete}
        onEditRole={onEditRole}
      />
    ),
  },
];

// Keep the original columns export for backward compatibility
export const columns = createColumns(1, 10);
