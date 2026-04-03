"use client";

import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import { CodeType } from "@/types/code-type";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import { ModuleType } from "@/types/code";

export const createCodeTypeColumns = (
  pageNum: number,
  pageSize: number,
  statusCode: ModuleType,
  onNavigate: (codeType: CodeType) => void
): ColumnDef<CodeType>[] => {
  return [
    {
      id: "index",
      header: "STT",
      size: 50,
      cell: ({ row }) => (pageNum - 1) * pageSize + row.index + 1,
    },
    {
      id: "search",
      accessorKey: "Name",
      header: "TÊN DANH MỤC",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words">
          {cell.getValue() as string}
        </div>
      ),
      enableSorting: true,
      enableColumnFilter: true,
      enableGlobalFilter: true,
      meta: {
        label: "Tên danh mục",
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
        <div className="whitespace-normal break-words max-w-[250px]">
          {cell.getValue() as string}
        </div>
      ),
    },
    {
      id: "status",
      accessorKey: "Status",
      header: "TRẠNG THÁI",
      enableColumnFilter: true,
      cell: ({ cell }) => {
        const status = cell.getValue<CodeType["Status"]>();
        const statusData = statusCode?.data?.find(
          (item) => item.Code === status
        );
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
      id: "Người tạo",
      accessorKey: "CreatedBy",
      header: "NGƯỜI TẠO",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words">
          {cell.getValue() as string}
        </div>
      ),
    },
    {
      id: "Ngày tạo",
      accessorKey: "CreatedOn",
      header: "NGÀY TẠO",
      cell: ({ cell }) => (
        <div>
          {new Date(cell.getValue() as string).toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </div>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 rounded-full border border-black cursor-pointer hover:bg-gray-100"
            onClick={() => {
              const codeType = row.original;
              onNavigate(codeType);
            }}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];
};
