"use client";
import { ColumnDef } from "@tanstack/react-table";
// Removed next/image to avoid remote host config errors; using native img instead
import type { ProductEntity } from "@/types/product";
import { Badge } from "@/components/ui/badge";
import { useGetCategoryByIdQuery } from "@/store/features/category/categoryApi";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconEdit, IconTrash, IconDotsVertical } from "@tabler/icons-react";
import { Globe } from "lucide-react";

// Local helper to style status consistently
function getProductStatusStyle(status: string) {
  return status === "ACT"
    ? "bg-green-100 text-green-800"
    : "bg-gray-100 text-gray-800";
}

function CategoryName({ id }: { id: string }) {
  const { data } = useGetCategoryByIdQuery(id, { skip: !id });
  const name = data?.name ?? id ?? "-";
  return <Badge variant="secondary">{name}</Badge>;
}

function ProductTypeDisplay({
  type,
  productTypeOptions,
}: {
  type: string;
  productTypeOptions?: Option[];
}) {
  const option = productTypeOptions?.find((opt) => opt.value === type);
  return <Badge variant="secondary">{option?.label || type}</Badge>;
}

type Option = { label: string; value: string };

export function createColumns(
  productTypeOptions?: Option[],
  categoryOptions?: Option[],
  onEdit?: (product: ProductEntity) => void,
  onDelete?: (product: ProductEntity) => void
): ColumnDef<ProductEntity, any>[] {
  return [
    {
      id: "index",
      header: () => <div className="text-center">STT</div>,
      size: 50,
      cell: ({ row, table }) => {
        const pageSize = table.getState().pagination.pageSize;
        const pageIndex = table.getState().pagination.pageIndex;
        return (
          <div className="text-center">
            {pageIndex * pageSize + row.index + 1}
          </div>
        );
      },
    },
    {
      id: "search",
      accessorKey: "search",
      header: () => null,
      cell: () => null,
      enableColumnFilter: true,
      enableSorting: false,
      enableHiding: false,
      size: 0,
      minSize: 0,
      maxSize: 0,
      meta: {
        label: "Tìm kiếm",
        placeholder: "Tìm kiếm sản phẩm...",
        variant: "text",
        icon: Globe as unknown as React.FC<React.SVGProps<SVGSVGElement>>,
      },
    },
    {
      id: "productSummary",
      header: () => <div className="text-left">SẢN PHẨM</div>,
      cell: ({ row }) => {
        const p = row.original;
        const url = p.thumbnailUrl || "";
        const productCode = p.productCode || "-";
        const sku = p.sku || undefined;
        return (
          <div className="flex items-center gap-3">
            <div className="shrink-0">
              {url ? (
                <img
                  src={url}
                  alt={p.name}
                  width={56}
                  height={56}
                  className="rounded-xs object-cover"
                />
              ) : (
                <div className="w-14 h-14 bg-muted rounded-xl" />
              )}
            </div>
            <div className="flex min-w-0 flex-col">
              <div
                className="font-medium text-base truncate max-w-[360px]"
                title={p.name || "-"}
              >
                {p.name || "-"}
              </div>
              <div
                className="text-muted-foreground text-sm truncate max-w-[360px]"
                title={productCode}
              >
                Code: {productCode}
              </div>
              {sku ? (
                <div
                  className="text-muted-foreground text-sm truncate max-w-[360px]"
                  title={sku}
                >
                  SKU: {sku}
                </div>
              ) : null}
            </div>
          </div>
        );
      },
      enableColumnFilter: false,
      enableSorting: false,
      size: 400,
    },
    {
      id: "productType",
      accessorKey: "productType",
      header: () => <div className="text-center">PHÂN LOẠI</div>,
      cell: ({ getValue }) => {
        const raw = getValue() as unknown;
        const types = Array.isArray(raw)
          ? (raw as (string | undefined)[]).filter((v): v is string =>
              Boolean(v)
            )
          : (raw as string | undefined)
            ? [raw as string]
            : [];
        return (
          <div className="flex flex-col items-center gap-1">
            {types.length > 0 ? (
              types.map((type) => (
                <ProductTypeDisplay
                  key={type}
                  type={type}
                  productTypeOptions={productTypeOptions}
                />
              ))
            ) : (
              <span>-</span>
            )}
          </div>
        );
      },
      enableColumnFilter: true,
      meta: {
        variant: "multiSelect",
        label: "Phân loại",
        options: productTypeOptions ?? [],
      },
    },
    {
      id: "categoryId",
      accessorKey: "categoryId",
      header: () => <div className="text-center">LOẠI NGÀNH HÀNG</div>,
      cell: ({ getValue }) => {
        const raw = getValue() as unknown;
        const ids = Array.isArray(raw)
          ? (raw as (string | undefined)[]).filter((v): v is string =>
              Boolean(v)
            )
          : (raw as string | undefined)
            ? [raw as string]
            : [];
        return (
          <div className="flex flex-col items-center gap-1">
            {ids.length > 0 ? (
              ids.map((id) => <CategoryName key={id} id={id} />)
            ) : (
              <span>-</span>
            )}
          </div>
        );
      },
      enableColumnFilter: true,
      meta: {
        variant: "multiSelect",
        label: "Loại ngành hàng",
        options: categoryOptions ?? [],
      },
    },
    {
      id: "status",
      accessorKey: "status",
      header: () => <div className="text-center">TRẠNG THÁI</div>,
      cell: ({ getValue }) => {
        const raw = getValue() as unknown;
        const statuses = Array.isArray(raw)
          ? (raw as (string | undefined)[]).filter((v): v is string =>
              Boolean(v)
            )
          : (raw as string | undefined)
            ? [raw as string]
            : [];

        if (statuses.length === 0) return <span>-</span>;

        return (
          <div className="flex flex-col items-center gap-1">
            {statuses.map((status) => {
              const color = getProductStatusStyle(status);
              return (
                <Badge
                  key={status}
                  variant="outline"
                  className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
                >
                  {status === "ACT" ? "Đang hoạt động" : "Ngừng hoạt động"}
                </Badge>
              );
            })}
          </div>
        );
      },
      enableColumnFilter: true,
      meta: {
        variant: "multiSelect",
        label: "Trạng thái",
        options: [
          { label: "Đang hoạt động", value: "ACT" },
          { label: "Ngừng hoạt động", value: "INA" },
        ],
      },
    },
    {
      id: "createdOn",
      accessorKey: "createdOn",
      header: () => <div className="text-center">NGÀY TẠO</div>,
      cell: ({ getValue }) => {
        const v = getValue() as string | undefined;
        return (
          <div className="text-center">
            {v ? format(new Date(v), "dd/MM/yyyy") : "-"}
          </div>
        );
      },
      enableColumnFilter: false,
      meta: {
        label: "Ngày tạo",
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center">THAO TÁC</div>,
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div className="flex justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Mở menu</span>
                  <IconDotsVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit?.(product)}>
                  <IconEdit className="mr-2 h-4 w-4" />
                  Chỉnh sửa
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete?.(product)}>
                  <IconTrash className="mr-2 h-4 w-4" />
                  Xóa
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      enableSorting: false,
      enableColumnFilter: false,
    },
  ];
}
