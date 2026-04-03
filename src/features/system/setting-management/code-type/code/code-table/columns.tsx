"use client";

import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import { CellAction } from "./cell-action";
import { CodeResponse, dataTypes, ModuleType } from "@/types/code";
import { Globe } from "lucide-react";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  statusCode: ModuleType,
  onEdit?: (data: CodeResponse) => void,
  onDelete?: (data: CodeResponse) => void
): ColumnDef<CodeResponse>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "Mã danh mục",
    accessorKey: "Code",
    header: "MÃ DANH MỤC",
    cell: ({ cell }) => <div>{cell.getValue() as string}</div>,
  },
  {
    id: "search",
    accessorKey: "DisplayAs",
    header: "TÊN HIỂN THỊ",
    cell: ({ cell }) => <div>{cell.getValue() as string}</div>,

    enableSorting: true,
    enableColumnFilter: true,
    enableGlobalFilter: true,
    meta: {
      label: "Truy cập cuối",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
      icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "Mô tả",
    accessorKey: "Description",
    header: "MÔ TẢ",
    cell: ({ cell }) => (
      <div className="truncate max-w-[250px]">{cell.getValue() as string}</div>
    ),
  },
  {
    id: "status",
    accessorKey: "Status",
    header: "TRẠNG THÁI",
    enableColumnFilter: true,
    cell: ({ cell }) => {
      const status = cell.getValue<CodeResponse["Status"]>();
      const statusData = statusCode?.data?.find((item) => item.Code === status);
      return (
        <Badge
          variant="outline"
          className={`capitalize ${status === "ACT" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
        >
          {statusData?.Description ||
            (status === "ACT" ? "Đang hoạt động" : "Không hoạt động")}
        </Badge>
      );
    },
    meta: {
      label: "Trạng thái",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options: [
        ...(statusCode?.data?.map((item) => ({
          label: item.Description || item.Value || item.Code,
          value: item.Code,
        })) ?? []),
      ],
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true;
      return row.getValue(columnId) === filterValue;
    },
  },
  {
    id: "Kiểu giá trị",
    accessorKey: "ValueType",
    header: "KIỂU GIÁ TRỊ",
    cell: ({ cell }) => {
      const value = (cell.getValue<string>() || "").toLowerCase();
      const item = dataTypes.find((dt) => dt.value.toLowerCase() === value);

      return item ? <div>{item.label}</div> : null;
    },
  },

  {
    id: "Người tạo",
    accessorKey: "CreatedBy",
    header: "NGƯỜI TẠO",
    cell: ({ cell }) => <div>{cell.getValue() as string}</div>,
  },
  {
    id: "Ngày tạo",
    accessorKey: "CreatedOn",
    header: "NGÀY TẠO",
    cell: ({ cell }) => {
      const createdOn = cell.getValue<CodeResponse["CreatedOn"]>();
      return <div>{dayjs(createdOn).format("DD/MM/YYYY")}</div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <CellAction data={row.original} onEdit={onEdit} onDelete={onDelete} />
    ),
  },
];
