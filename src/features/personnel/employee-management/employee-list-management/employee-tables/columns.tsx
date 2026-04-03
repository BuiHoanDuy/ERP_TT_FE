"use client";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text } from "lucide-react";
import { CellAction } from "./cell-action";
import { CATEGORY_OPTIONS } from "./options";
import { statusCode } from "@/constants/code";
import { getStatusStyle } from "@/utils";
import { Employee } from "@/types/employee";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);
export const createColumns = (
  pageNum: number,
  pageSize: number,
  onViewDetail?: (employee: Employee) => void,
  onDelete?: (employee: Employee) => void
): ColumnDef<Employee>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "personalInfo",
    accessorKey: "fullName",
    header: ({ column }: { column: Column<Employee, unknown> }) => (
      <DataTableColumnHeader column={column} title="THÔNG TIN CHUNG" />
    ),
    cell: ({ row }) => {
      const employee = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-semibold">{employee.fullName}</span>
          <span className="text-sm text-gray-500">{employee.employeeCode}</span>
          <span className="text-sm text-gray-500">{employee.userName}</span>
        </div>
      );
    },
    meta: {
      label: "Thông tin chung",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableSorting: true,
  },
  {
    id: "Description",
    accessorKey: "email",
    header: ({ column }: { column: Column<Employee, unknown> }) => (
      <DataTableColumnHeader column={column} title="THÔNG TIN LIÊN HỆ" />
    ),
    cell: ({ row }) => {
      const employee = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-semibold">{employee.email}</span>
          <span className="text-sm text-gray-500">{employee.phone}</span>
          <span className="text-sm text-gray-500">{employee.address}</span>
        </div>
      );
    },
    meta: {
      label: "Thông tin liên hệ",
      placeholder: "Tìm kiếm tên, email",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableColumnFilter: true,
    enableSorting: true,
  },
  {
    id: "userCount",
    accessorKey: "gender",
    header: "THÔNG TIN CÁ NHÂN",
    cell: ({ row }) => {
      const employee = row.original;

      const getGenderDisplay = (gender?: string) => {
        if (!gender) return "";
        const g = String(gender).trim();
        if (g === "M" || g === "Male") return "Nam";
        if (g === "F" || g === "Female") return "Nữ";
        return g;
      };

      return (
        <div className="flex flex-col">
          <span className="font-semibold">
            {getGenderDisplay(employee.gender)}
          </span>
          <span className="text-sm text-gray-500">
            CCCD: {employee.nationalId}
          </span>
          <span className="text-sm text-gray-500">
            Ngày sinh:{" "}
            {employee.dateOfBirth
              ? dayjs.utc(employee.dateOfBirth).format("DD/MM/YYYY")
              : ""}
          </span>
        </div>
      );
    },
    meta: {
      label: "Thông tin cá nhân",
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
      const currentStatus = cell.getValue<Employee["status"]>();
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
    enableSorting: true,
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options: CATEGORY_OPTIONS,
    },
  },
  {
    id: "createdOn",
    accessorKey: "createdOn",
    header: ({ column }: { column: Column<Employee, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGÀY TẠO" />
    ),
    cell: ({ cell }) => {
      const currentCreatedOn = cell.getValue<Employee["createdOn"]>();
      if (!currentCreatedOn)
        return <span className="text-sm text-gray-500">Không xác định</span>;
      return (
        <span className="text-sm text-gray-500">
          {dayjs.utc(currentCreatedOn).format("DD/MM/YYYY")}
        </span>
      );
    },
    enableSorting: true,
    meta: {
      label: "Ngày tạo",
      variant: "date",
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <CellAction
        data={row.original}
        onViewDetail={onViewDetail}
        onDelete={onDelete}
      />
    ),
  },
];

export const columns = createColumns(1, 10, undefined, undefined);
