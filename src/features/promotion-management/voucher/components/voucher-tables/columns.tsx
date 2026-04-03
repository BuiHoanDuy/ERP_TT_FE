"use client";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { User } from "@/types/user";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text } from "lucide-react";
import dayjs from "dayjs";
import { CellAction } from "./cell-action";
import { CATEGORY_OPTIONS } from "./options";
import { statusCode } from "@/constants/code";
import { getStatusStyle } from "@/utils";
import { Voucher } from "@/types/voucher";
import Link from "next/link";

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("vi-VN").format(value) + " VNĐ";
};

function CodeLink({ idOrCode, code }: { idOrCode: string; code: string }) {
  const href = `/sale/promotion-management/voucher-management/${encodeURIComponent(idOrCode)}`;
  return (
    <Link
      href={href}
      className="hover:underline"
      title={`Xem lịch sử dụng voucher ${code}`}
    >
      {code}
    </Link>
  );
}

export const createColumns = (
  pageNum: number,
  pageSize: number,
  onEdit?: (voucher: Voucher) => void,
  onDelete?: (voucher: Voucher) => void,
  handleToggleStatus?: (voucher: Voucher, newStatus: string) => void
): ColumnDef<Voucher>[] => [
  {
    id: "index",
    header: "Stt",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "code",
    accessorKey: "code",
    header: ({ column }: { column: Column<Voucher, unknown> }) => (
      <DataTableColumnHeader column={column} title="Mã voucher" />
    ),
    cell: ({ cell, row }) => {
      const code = cell.getValue<Voucher["code"]>() as string;
      const idOrCode = (row.original.id || row.original.code) as string;
      return (
        <div className="text-left">
          <CodeLink idOrCode={idOrCode} code={code} />
        </div>
      );
    },
    meta: {
      label: "Mã voucher",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "search",
    accessorKey: "description",
    header: "Mô tả",

    cell: ({ cell }) => {
      const description = cell.getValue<Voucher["description"]>();
      const shortDescription =
        description.length > 50
          ? description.slice(0, 50) + "..."
          : description;

      return (
        <div
          className="truncate max-w-[300px] whitespace-nowrap overflow-hidden text-left"
          title={description}
        >
          {shortDescription}
        </div>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Mô tả",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "discountValue",
    accessorKey: "discountValue",
    header: ({ column }: { column: Column<Voucher, unknown> }) => (
      <DataTableColumnHeader column={column} title="Giá trị" />
    ),
    cell: ({ cell }) => {
      const value = cell.getValue<Voucher["discountValue"]>();
      return <div>{formatCurrency(value)}</div>;
    },
    meta: {
      label: "Giá trị",
      variant: "number",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "minOrderValue",
    accessorKey: "minOrderValue",
    header: ({ column }: { column: Column<Voucher, unknown> }) => (
      <DataTableColumnHeader column={column} title="Giá trị tối thiểu" />
    ),
    cell: ({ cell }) => {
      const value = cell.getValue<Voucher["minOrderValue"]>();
      return <div>{formatCurrency(value)}</div>;
    },
    meta: {
      label: "Giá trị tối thiểu",
      variant: "number",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "validFrom",
    accessorKey: "validFrom",
    header: ({ column }: { column: Column<Voucher, unknown> }) => (
      <DataTableColumnHeader column={column} title="Ngày bắt đầu" />
    ),
    cell: ({ row }) => {
      const validFrom = row.getValue("validFrom") as string;
      const validTo = row.getValue("validTo") as string;
      const endDate = validTo ? new Date(validTo) : null;
      const today = new Date();

      const diffTime = endDate ? endDate.getTime() - today.getTime() : 0;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let textColor = "text-black";
      if (endDate) {
        if (diffDays < 0) {
          textColor = "text-red-600 font-semibold";
        } else if (diffDays <= 3) {
          textColor = "text-yellow-600 font-semibold";
        }
      }

      return (
        <div className={textColor}>{dayjs(validFrom).format("DD/MM/YYYY")}</div>
      );
    },
    meta: {
      label: "Ngày bắt đầu",
      placeholder: "Tất cả",
      variant: "date",
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true;
      return row.getValue(columnId) === filterValue;
    },
  },
  {
    id: "validTo",
    accessorKey: "validTo",
    header: ({ column }: { column: Column<Voucher, unknown> }) => (
      <DataTableColumnHeader column={column} title="Ngày kết thúc" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("validTo") as string;
      const endDate = value ? new Date(value) : null;
      const today = new Date();

      const diffTime = endDate ? endDate.getTime() - today.getTime() : 0;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let textColor = "text-black";

      if (endDate) {
        if (diffDays < 0) {
          textColor = "text-red-600 font-semibold";
        } else if (diffDays <= 3) {
          textColor = "text-yellow-600 font-semibold";
        }
      }

      return (
        <div className={textColor}>
          {endDate ? dayjs(endDate).format("DD/MM/YYYY") : "-"}
        </div>
      );
    },
    meta: {
      label: "Ngày kết thúc",
      variant: "date",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "status",
    accessorKey: "status",
    header: "Trạng thái",
    cell: ({ cell }) => {
      const currentStatus = cell.getValue<User["status"]>();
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
    id: "MaxUsage",
    accessorKey: "maxUsage",
    header: ({ column }: { column: Column<Voucher, unknown> }) => (
      <DataTableColumnHeader column={column} title="Số lượng" />
    ),
    cell: ({ cell }) => <div>{cell.getValue<Voucher["maxUsage"]>()}</div>,
    meta: {
      label: "Số lượng",
      variant: "text",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "createdOn",
    accessorKey: "createdOn",
    header: ({ column }: { column: Column<Voucher, unknown> }) => (
      <DataTableColumnHeader column={column} title="Ngày tạo" />
    ),
    cell: ({ row }) => {
      const value = row.getValue("createdOn") as string;

      return <div>{value ? dayjs(value).format("DD/MM/YYYY") : "-"}</div>;
    },
    meta: {
      label: "Ngày tạo",
      variant: "date",
      icon: Text as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "actions",
    header: "Thao tác",
    cell: ({ row }) => {
      const voucher = row.original;
      const canEdit =
        voucher.status === "PND" ||
        voucher.status === "ACT" ||
        voucher.status === "INA";
      const canDelete = voucher.status === "PND";

      return (
        <CellAction
          data={voucher}
          onEdit={canEdit ? onEdit : undefined}
          onDelete={canDelete ? onDelete : undefined}
          onChangeStatus={handleToggleStatus}
        />
      );
    },
  },
];
