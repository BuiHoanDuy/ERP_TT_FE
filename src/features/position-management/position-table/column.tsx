"use client";

import { Badge } from "@/components/ui/badge";
import { ColumnDef, Column } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { ModuleType } from "@/types/code";
import { Globe } from "lucide-react";
import { GetPositions } from "@/types/position";
import { STATUS } from "@/utils/constants";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import dayjs from "dayjs";

const STATUS_LABELS: Record<string, string> = {
  ACT: "Đang hoạt động",
  INA: "Ngưng hoạt động",
};
export const createColumns = (
  pageNum: number,
  pageSize: number,
  statusCode: ModuleType,
  onDelete?: (data: GetPositions) => void
): ColumnDef<GetPositions>[] => [
  {
    id: "index",
    header: () => <div className="pr-15">STT</div>,
    size: 50,
    cell: ({ row }) => (
      <div className="pr-10">{(pageNum - 1) * pageSize + row.index + 1}</div>
    ),
  },
  {
    id: "Code",
    accessorKey: "Code",
    size: 60,
    header: ({ column }: { column: Column<GetPositions, unknown> }) => (
      <DataTableColumnHeader column={column} title="MÃ CHỨC DANH" />
    ),
    meta: {
      label: "Mã chức danh",
    },
    cell: ({ cell }) => {
      const code = cell.getValue<GetPositions["Code"]>() || "";
      const shortCode = code.length > 50 ? code.slice(0, 50) + "..." : code;
      return (
        <div
          className="truncate max-w-[200px] whitespace-nowrap overflow-hidden"
          title={code}
        >
          {shortCode}
        </div>
      );
    },
    enableSorting: true,
    enableColumnFilter: true,
  },
  {
    id: "Title",
    accessorKey: "Title",
    header: ({ column }: { column: Column<GetPositions, unknown> }) => (
      <DataTableColumnHeader column={column} title="TÊN CHỨC DANH" />
    ),
    cell: ({ cell }) => {
      const Title = cell.getValue<GetPositions["Title"]>() || "";
      const shortTitle = Title.length > 50 ? Title.slice(0, 50) + "..." : Title;
      return (
        <div
          className="truncate max-w-[300px] whitespace-nowrap overflow-hidden"
          title={Title}
        >
          {shortTitle}
        </div>
      );
    },
    meta: {
      label: "Tên chức danh",
    },
  },
  {
    id: "jobPurpose",
    accessorKey: "JobPurpose",
    header: () => <div className="pr-15">MỤC TIÊU CÔNG VIỆC</div>,
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words pr-10">
        {cell.getValue() as string}
      </div>
    ),
    meta: {
      label: "Mục tiêu công việc",
    },
  },
  {
    id: "search",
    accessorKey: "Skills",
    header: () => <div className="pr-15">KỸ NĂNG YÊU CẦU</div>,
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words pr-10">
        {cell.getValue() as string}
      </div>
    ),
    meta: {
      label: "Kỹ năng yêu cầu",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
      icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
    enableSorting: true,
    enableColumnFilter: true,
  },
  {
    id: "status",
    accessorKey: "Status",
    header: () => <div className="pr-15">TRẠNG THÁI</div>,
    enableColumnFilter: true,
    cell: ({ cell }) => {
      const status = cell.getValue<GetPositions["Status"]>();
      return (
        <Badge
          variant="outline"
          className={`capitalize ${
            status === STATUS.ACTIVE
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {STATUS_LABELS[status ?? ""] ?? status}
        </Badge>
      );
    },
    meta: {
      label: "Trạng thái",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options:
        statusCode?.data?.map((item) => ({
          label: STATUS_LABELS[item.Code] ?? item.Code,
          value: item.Code,
        })) ?? [],
    },
  },
  {
    id: "createdOn",
    accessorKey: "CreatedOn",
    enableHiding: true,
    cell: ({ cell }) => {
      const createdOn = cell.getValue<GetPositions["CreatedOn"]>();
      return (
        <div className="whitespace-nowrap pr-10">
          {dayjs(createdOn).format("DD/MM/YYYY")}
        </div>
      );
    },
    header: ({ column }: { column: Column<GetPositions, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGÀY TẠO" />
    ),
    meta: {
      label: "Ngày tạo",
    },
    enableSorting: true,
    enableColumnFilter: true,
  },
  {
    id: "createdBy",
    accessorKey: "CreatedBy",
    enableHiding: true,
    header: () => <div className="pr-15">NGƯỜI TẠO</div>,
    cell: ({ cell }) => {
      const createdBy = cell.getValue<GetPositions["CreatedBy"]>() || "";
      const shortCreatedBy =
        createdBy.length > 50 ? createdBy.slice(0, 50) + "..." : createdBy;
      return (
        <div
          className="truncate max-w-[200px] whitespace-nowrap overflow-hidden"
          title={createdBy}
        >
          {shortCreatedBy}
        </div>
      );
    },
    meta: {
      label: "Người tạo",
    },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <div className="text-center">
        <CellAction data={row.original} onDelete={onDelete} />
      </div>
    ),
  },
];
