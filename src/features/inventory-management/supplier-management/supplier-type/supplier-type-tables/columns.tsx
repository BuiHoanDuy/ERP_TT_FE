import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconDotsVertical, IconEdit, IconTrash } from "@tabler/icons-react";
import { SupplierType } from "@/types/supplier";

export function createColumns(
  startIndex: number,
  onDelete?: (item: SupplierType) => void,
  onEdit?: (item: SupplierType) => void
): ColumnDef<SupplierType, unknown>[] {
  return [
    {
      id: "stt",
      header: () => <div className="text-center">STT</div>,
      size: 30,
      cell: ({ row, table }) => {
        const pageSize = table.getState().pagination.pageSize;
        const pageIndex = table.getState().pagination.pageIndex;
        return (
          <div className="text-center">
            {pageIndex * pageSize + row.index + 1}
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: "Code",
      header: () => "MÃ LOẠI",
      id: "Mã loại",
      enableColumnFilter: false,
    },
    {
      accessorKey: "Title",
      header: () => "TÊN LOẠI",
      id: "Tên loại",
      enableColumnFilter: false,
      cell: ({ cell }) => {
        const value = cell.getValue<SupplierType["Title"]>();
        return (
          <div className="text-left truncate max-w-[250px]" title={value}>
            {value}
          </div>
        );
      },
    },
    {
      accessorKey: "SupplierCount",
      header: () => "SỐ LƯỢNG NHÀ CUNG CẤP",
      id: "Số lượng nhà cung cấp",
      meta: { label: "Số lượng nhà cung cấp" },
      cell: ({ row }) => (
        <div className="text-center">{row.original?.SupplierCount ?? 0}</div>
      ),
      enableSorting: false,
    },
    {
      accessorKey: "Description",
      header: () => "MÔ TẢ",
      id: "Mô tả",
      enableSorting: false,
      enableColumnFilter: false,
      cell: ({ cell }) => {
        const value = cell.getValue<SupplierType["Description"]>();
        return (
          <div className="text-left truncate max-w-[250px]" title={value}>
            {value}
          </div>
        );
      },
    },
    {
      accessorKey: "CreateOn",
      header: () => "NGÀY TẠO",
      id: "Ngày tạo",
      meta: { label: "Ngày tạo" },
      cell: ({ row }) => {
        const v = row.original?.CreateOn;
        if (!v) return "";
        try {
          const d = new Date(v);
          return new Intl.DateTimeFormat("vi-VN", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          }).format(d);
        } catch {
          return v;
        }
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center">THAO TÁC</div>,
      enableSorting: false,
      cell: ({ row }) => {
        const item = row.original;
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
                <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onEdit?.(item)}>
                  <IconEdit className="mr-2 h-4 w-4" /> Cập nhật
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete?.(item)}>
                  <IconTrash className="mr-2 h-4 w-4" /> Xóa
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
