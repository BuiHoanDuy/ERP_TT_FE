"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { productPrice } from "@/types/productPrice";
import { Globe, Calendar, DollarSign } from "lucide-react";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import dayjs from "dayjs";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  onHistory?: (data: productPrice) => void,
  onDetails?: (data: productPrice) => void,
  currencyOptions?: { label: string; value: string }[],
  currencyMap?: Record<string, string>,
  categoryOptions?: { label: string; value: string }[]
): ColumnDef<productPrice>[] => {
  const categoryIdToNameMap = Object.fromEntries(
    (categoryOptions || []).map((cat) => [cat.value, cat.label])
  );

  return [
    {
      id: "index",
      header: "Stt",
      size: 50,
      cell: ({ row }) => {
        return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      id: "Name",
      accessorKey: "Name",
      header: ({ column }: { column: Column<productPrice, unknown> }) => (
        <DataTableColumnHeader column={column} title="Tên sản phẩm" />
      ),
      cell: ({ row }) => {
        const p = row.original;
        const url = p.ThumbnailUrl || "";
        const name = p.Name || "-";
        return (
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="shrink-0">
              {url ? (
                <img
                  src={url}
                  alt={name}
                  width={56}
                  height={56}
                  className="rounded-xl object-cover"
                />
              ) : (
                <div className="w-14 h-14 bg-muted rounded-xl" />
              )}
            </div>
            <div className="flex min-w-0 flex-col">
              <div
                className="font-medium text-base whitespace-normal break-words"
                title={name}
              >
                {name}
              </div>
            </div>
          </div>
        );
      },
      enableSorting: true,
      enableColumnFilter: true,
      enableGlobalFilter: true,
      size: 400,
      meta: {
        label: "Tên sản phẩm",
        placeholder: "Nhập để tìm kiếm...",
        variant: "text",
        icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "categoryId",
      accessorKey: "Category",
      header: "Ngành hàng",
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words px-4 py-2">
          {cell.getValue() as string}
        </div>
      ),
      enableSorting: true,
      enableColumnFilter: true,
      size: 250,
      filterFn: (row, columnId, filterValue) => {
        if (!filterValue || filterValue.length === 0) return true;
        const cellValue = row.getValue("Category") as string;
        const selectedCategoryNames = (filterValue as string[])
          .map((id) => categoryIdToNameMap[id])
          .filter(Boolean);
        return selectedCategoryNames.includes(cellValue);
      },
      meta: {
        label: "Ngành hàng",
        placeholder: "Tất cả ngành hàng",
        variant: "multiSelect",
        options: categoryOptions ?? [],
      },
    },
    {
      id: "ApplyFor",
      accessorKey: "ApplyFor",
      header: ({ column }: { column: Column<productPrice, unknown> }) => (
        <DataTableColumnHeader column={column} title="Sl nhóm áp dụng" />
      ),
      cell: ({ cell }) => (
        <div className="whitespace-normal break-words text-center">
          {(cell.getValue() as number) || "-"}
        </div>
      ),
      enableSorting: true,
      meta: {
        label: "SL nhóm áp dụng",
      },
    },
    {
      id: "Currency",
      accessorKey: "Currency",
      header: "Tiền tệ",
      cell: ({ cell }) => {
        const code = (cell.getValue() as string) || "";
        const display = code || code || "-";
        return (
          <div className="whitespace-normal break-words px-4 py-2">
            {display}
          </div>
        );
      },
      enableSorting: true,
      enableColumnFilter: true,
      filterFn: (row, columnId, filterValue) => {
        if (!filterValue || filterValue.length === 0) return true;
        return (filterValue as string[]).includes(row.getValue(columnId));
      },
      meta: {
        label: "Tiền tệ",
        placeholder: "Tất cả",
        variant: "multiSelect",
        options: currencyOptions ?? [],
        icon: DollarSign as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "ApplyOn",
      accessorKey: "ApplyOn",
      header: ({ column }: { column: Column<productPrice, unknown> }) => (
        <DataTableColumnHeader column={column} title="Ngày áp dụng" />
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
      id: "CreatedOn",
      accessorKey: "CreatedOn",
      header: ({ column }: { column: Column<productPrice, unknown> }) => (
        <DataTableColumnHeader column={column} title="Ngày tạo" />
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
    {
      id: "actions",
      cell: ({ row }) => (
        <CellAction
          data={row.original}
          onHistory={onHistory}
          onDetails={onDetails}
        />
      ),
    },
  ];
};
