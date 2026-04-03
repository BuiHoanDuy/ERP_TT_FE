"use client";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { User } from "@/types/user";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text } from "lucide-react";
import dayjs from "dayjs";
import { CellAction } from "./cell-action";
import { generateRoleOptions } from "./options";
import { Role } from "@/types/role";
import { getStatusStyle } from "@/utils";
import { ModuleType } from "@/types/code";
import { STATUS } from "@/utils/constants";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  onEdit?: (user: User) => void,
  onDelete?: (user: User) => void,
  onEditRole?: (user: User) => void,
  onUnlock?: (user: User) => void,
  roles: Role[] = [],
  userStatus: ModuleType = { data: [] }
): ColumnDef<User>[] => {
  // Generate dynamic role options from roles array, fallback to static options
  const roleOptions = roles.length > 0 ? generateRoleOptions(roles) : [];

  return [
    {
      id: "index",
      header: "STT",
      size: 50,
      cell: ({ row }) => {
        return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      id: "UserName",
      accessorKey: "userName",
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title="TÊN ĐĂNG NHẬP" />
      ),
      cell: ({ cell }) => {
        const userName = cell.getValue<User["userName"]>() || "";
        const shortName =
          userName.length > 50 ? userName.slice(0, 50) + "..." : userName;

        return (
          <div
            className="truncate max-w-[300px] whitespace-nowrap overflow-hidden"
            title={userName}
          >
            {shortName}
          </div>
        );
      },
      meta: {
        label: "Tên hiển thị",
        placeholder: "Search display name...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "DisplayName",
      accessorKey: "displayName",
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title="TÊN HIỂN THỊ" />
      ),
      cell: ({ cell }) => {
        const displayName = cell.getValue<User["displayName"]>() || "";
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
      meta: {
        label: "Tên đăng nhập",
        placeholder: "Search user name...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "Email",
      accessorKey: "email",
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title="EMAIL" />
      ),
      cell: ({ cell }) => {
        const email = cell.getValue<User["email"]>() || "";
        const shortEmail =
          email.length > 50 ? email.slice(0, 50) + "..." : email;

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
        placeholder: "Tìm kiếm tên, email, sđt...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
      enableColumnFilter: true,
    },
    {
      id: "Phone",
      accessorKey: "phone",
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title="SỐ ĐIỆN THOẠI" />
      ),
      cell: ({ cell }) => <div>{cell.getValue<User["phone"]>()}</div>,
      meta: {
        label: "Số điện thoại",
        placeholder: "Search phone...",
        variant: "text",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "status",
      accessorKey: "status",
      header: "TRẠNG THÁI",
      cell: ({ cell }) => {
        const currentStatus = cell.getValue<User["status"]>();

        const matched = userStatus?.data.find((c) => c.Code === currentStatus);

        const color = getStatusStyle(currentStatus);
        return (
          <Badge
            variant="outline"
            className={`flex items-center gap-1 px-2 py-1 ${color}`}
          >
            {matched?.DisplayAs || matched?.Description || "Không xác định"}
          </Badge>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: "Trạng thái",
        variant: "multiSelect",
        options:
          userStatus?.data
            .filter((c) => c.Code !== STATUS.DELETED)
            .map((c) => ({
              label: c.DisplayAs || c.Description,
              value: c.Code,
            })) || [],
      },
    },
    {
      id: "roleName",
      accessorKey: "roleName",
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title="VAI TRÒ" />
      ),
      cell: ({ cell }) => {
        const roleName = cell.getValue<User["roleName"]>() || "Chưa cập nhật";
        return <div>{roleName}</div>;
      },
      enableColumnFilter: true,
      meta: {
        variant: "multiSelect",
        options: roleOptions,
        label: "Vai trò",
        icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "CreatedOn",
      accessorKey: "createdOn",
      cell: ({ cell }) => {
        const createdOn = cell.getValue<User["createdOn"]>();
        return <div>{dayjs(createdOn).format("DD/MM/YYYY")}</div>;
      },
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title="NGÀY TẠO" />
      ),
      meta: {
        label: "Ngày tạo",
        placeholder: "Search created on...",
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
          onUnlock={onUnlock}
        />
      ),
    },
  ];
};

// Keep the original columns export for backward compatibility
export const columns = createColumns(
  1,
  10,
  undefined,
  undefined,
  undefined,
  undefined,
  []
);
