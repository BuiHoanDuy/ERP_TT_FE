"use client";

import { Badge } from "@/components/ui/badge";
import { Column, ColumnDef } from "@tanstack/react-table";
import { ProductPriceById } from "@/types/productPrice";
import { Calendar, DollarSign } from "lucide-react";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import dayjs from "dayjs";
import { Code } from "@/types/code";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  applyForCodes?: Code[],
  currencyMap?: Record<string, string>,
  statusMap?: Record<string, string>,
  currencyOptions?: { label: string; value: string }[],
  statusOptions?: { label: string; value: string }[],
  applyForDisplayMap?: Record<string, string>,
  applyForOptions?: { label: string; value: string }[]
): ColumnDef<ProductPriceById>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => {
      return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
    },
  },
  {
    id: "UnitPriceBT",
    accessorKey: "UnitPriceBT",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="GIÁ CHƯA BAO GỒM THUẾ" />
    ),
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {(() => {
          const value = cell.getValue() as number | null | undefined;
          return value !== null && value !== undefined
            ? `${value.toLocaleString("vi-VN")}`
            : "-";
        })()}
      </div>
    ),
    enableSorting: true,
    meta: {
      label: "Giá chưa bao gồm thuế",
    },
  },
  {
    id: "TaxRate",
    accessorKey: "TaxRate",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="THUẾ SUẤT (%)" />
    ),
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {(() => {
          const value = cell.getValue() as number | null | undefined;
          return value !== null && value !== undefined
            ? `${Number(value).toFixed(2)}%`
            : "-";
        })()}
      </div>
    ),
    enableSorting: true,
    meta: {
      label: "Thuế suất",
    },
  },
  {
    id: "TaxAmt",
    accessorKey: "TaxAmt",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="SỐ TIỀN THUẾ" />
    ),
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {(() => {
          const value = cell.getValue() as number | null | undefined;
          return value !== null && value !== undefined
            ? `${value.toLocaleString("vi-VN")}`
            : "-";
        })()}
      </div>
    ),
    enableSorting: true,
    meta: {
      label: "Số tiền thuế",
    },
  },
  {
    id: "UnitPriceAT",
    accessorKey: "UnitPriceAT",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="GIÁ ĐÃ BAO GỒM THUẾ" />
    ),
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {(() => {
          const value = cell.getValue() as number | null | undefined;
          return value !== null && value !== undefined
            ? `${value.toLocaleString("vi-VN")}`
            : "-";
        })()}
      </div>
    ),
    enableSorting: true,
    meta: {
      label: "Giá đã bao gồm thuế",
    },
  },
  {
    id: "Note",
    accessorKey: "Note",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="GHI CHÚ" />
    ),
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {(cell.getValue() as string) || "-"}
      </div>
    ),
    enableSorting: true,
    meta: {
      label: "Ghi chú",
    },
  },
  {
    id: "ApplyFor",
    accessorKey: "ApplyFor",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="ÁP DỤNG CHO" />
    ),
    cell: ({ cell }) => {
      const applyFor = cell.getValue() as string;

      if (!applyFor) return <div>-</div>;

      if (!applyForCodes || applyForCodes.length === 0) {
        return <div className="whitespace-normal break-words">{applyFor}</div>;
      }

      const groups = applyFor.split(",").map((code) => code.trim());

      const displayNames = groups.map((code) => {
        const mapped = applyForDisplayMap?.[code];
        if (mapped) return mapped;
        const codeData = applyForCodes?.find((c) => c.Code === code);
        return codeData?.DisplayAs || codeData?.Value || code;
      });

      return (
        <div className="whitespace-normal break-words">
          {displayNames.join(", ")}
        </div>
      );
    },
    enableSorting: true,
    enableColumnFilter: true,
    meta: {
      label: "Áp dụng cho",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options: applyForOptions ?? [],
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue || (filterValue as string[]).length === 0) return true;
      const value: string = row.getValue(columnId) as string;
      if (!value) return false;
      const codes = value.split(",").map((s) => s.trim());
      return codes.some((c) => (filterValue as string[]).includes(c));
    },
  },
  {
    id: "Currency",
    accessorKey: "Currency",
    header: "TIỀN TỆ",
    cell: ({ cell }) => {
      const code = (cell.getValue() as string) || "";
      const display = (code && currencyMap && currencyMap[code]) || code || "-";
      return <div className="whitespace-normal break-words">{display}</div>;
    },
    enableSorting: true,
    enableColumnFilter: true,
    meta: {
      label: "Tiền tệ",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options: currencyOptions ?? [],
      icon: DollarSign as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "Status",
    accessorKey: "Status",
    header: "TRẠNG THÁI",
    enableSorting: true,
    enableColumnFilter: true,
    cell: ({ cell }) => {
      const status = (cell.getValue() as string) || "";
      const display =
        (status && statusMap && statusMap[status]) || status || "-";
      return (
        <Badge
          variant="outline"
          className={`capitalize ${
            status === "ACT"
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {display}
        </Badge>
      );
    },
    meta: {
      label: "Trạng thái",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options: statusOptions ?? [],
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue || filterValue.length === 0) return true;
      return filterValue.includes(row.getValue(columnId));
    },
  },
  {
    id: "ApplyOn",
    accessorKey: "ApplyOn",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGÀY ÁP DỤNG" />
    ),
    cell: ({ cell }) => {
      const date = cell.getValue() as Date;
      return (
        <div className="whitespace-normal break-words">
          {date ? dayjs(date).format("DD/MM/YYYY") : "-"}
        </div>
      );
    },
    enableSorting: true,
    meta: {
      label: "Ngày áp dụng",
      placeholder: "Chọn ngày...",
      variant: "date",
      icon: Calendar as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
    },
  },
  {
    id: "CreatedBy",
    accessorKey: "CreatedBy",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGƯỜI TẠO" />
    ),
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {(cell.getValue() as string) || "-"}
      </div>
    ),
    enableSorting: true,
    meta: {
      label: "Người tạo",
    },
  },
  {
    id: "CreatedOn",
    accessorKey: "CreatedOn",
    header: ({ column }: { column: Column<ProductPriceById, unknown> }) => (
      <DataTableColumnHeader column={column} title="NGÀY TẠO" />
    ),
    cell: ({ cell }) => {
      const date = cell.getValue() as Date;
      return (
        <div className="whitespace-normal break-words">
          {date ? dayjs(date).format("DD/MM/YYYY") : "-"}
        </div>
      );
    },
    enableSorting: true,
    meta: {
      label: "Ngày tạo",
    },
  },
];
