"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { ModuleType } from "@/types/code";
import { formatDate } from "@/lib/format";
import { CellAction } from "./cell-action";

type Classification = {
  Id: string;
  Code: string;
  Value: string;
  Description: string;
  Status: string;
  CreatedOn?: string;
};

const mockStatusCode: ModuleType = {
  data: [
    {
      Id: "",
      Name: "",
      Code: "ACT",
      Value: "",
      Description: "Đang hoạt động",
      DisplayAs: "Đang hoạt động",
    },
    {
      Id: "",
      Name: "",
      Code: "INA",
      Value: "",
      Description: "Ngưng hoạt động",
      DisplayAs: "Ngưng hoạt động",
    },
  ],
};

export const createClassificationColumns = (
  pageNum: number,
  pageSize: number,
  statusCode: ModuleType = mockStatusCode,
  onEdit?: (data: Classification) => void,
  onDelete?: (data: Classification) => void
): ColumnDef<Classification, any>[] => [
  {
    id: "index",
    header: "STT",
    size: 60,
    cell: ({ row }) => (pageNum - 1) * pageSize + row.index + 1,
  },
  {
    accessorKey: "Code",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Mã phân loại" />
    ),
    cell: ({ cell }) => <div>{cell.getValue<string>()}</div>,
    meta: {
      label: "Mã phân loại",
    },
  },
  {
    accessorKey: "Value",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tên phân loại" />
    ),
    cell: ({ cell }) => (
      <div className="truncate max-w-[240px]">{cell.getValue<string>()}</div>
    ),
    enableColumnFilter: true,
    filterFn: (row, columnId, filterValue) => {
      const value = row.getValue<string>(columnId);
      const code = row.getValue<string>("Code");
      if (!filterValue || filterValue.length === 0) return true;
      const searchTerm = filterValue.toLowerCase();
      return (
        value.toLowerCase().includes(searchTerm) ||
        code.toLowerCase().includes(searchTerm)
      );
    },
    meta: {
      label: "Tên phân loại",
      placeholder: "Nhập mã hoặc tên phân loại...",
      variant: "text",
    },
  },
  {
    id: "status",
    accessorKey: "Status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Trạng thái" />
    ),
    cell: ({ cell }) => {
      const status = cell.getValue<string>();
      const statusData = statusCode?.data?.find((s) => s.Code === status);
      return (
        <Badge
          variant="outline"
          className={
            status === "ACT"
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
          }
        >
          {statusData?.Description || status}
        </Badge>
      );
    },
    meta: {
      label: "Trạng thái",
      variant: "multiSelect",
      options:
        statusCode?.data?.map((item) => ({
          label: item.Description || item.Code,
          value: item.Code,
        })) ?? [],
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue || filterValue.length === 0) return true;
      return filterValue.includes(row.getValue(columnId));
    },
  },
  {
    accessorKey: "CreatedOn",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Ngày tạo" />
    ),
    cell: ({ cell }) => (
      <div>
        {cell.getValue<string>() ? formatDate(cell.getValue<string>()) : ""}
      </div>
    ),
    meta: {
      label: "Ngày tạo",
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <CellAction data={row.original} onEdit={onEdit} onDelete={onDelete} />
    ),
  },
];
