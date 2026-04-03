import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { DisplayPromotionDetail } from "@/types/promotion-detail";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  onDelete?: (data: DisplayPromotionDetail) => void
): ColumnDef<DisplayPromotionDetail>[] => [
  {
    id: "index",
    header: "STT",
    size: 50,
    cell: ({ row }) => (
      <div className="text-left">
        {(pageNum - 1) * pageSize + row.index + 1}
      </div>
    ),
  },
  {
    id: "productName",
    accessorKey: "ProductName",
    header: "SẢN PHẨM",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
    enableSorting: true,
    enableGlobalFilter: true,
    meta: {
      label: "Tên sản phẩm",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
    },
  },
  {
    id: "Số lượng",
    accessorKey: "Quantity",
    header: "SỐ LƯỢNG",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words pl-5">
        {cell.getValue() as string}
      </div>
    ),
  },
  {
    id: "Giá tiền",
    accessorKey: "Price",
    header: "GIÁ TIỀN",
    cell: ({ row }) => {
      const priceValue = row.original.Price;
      const price =
        typeof priceValue === "string"
          ? parseFloat((priceValue as string).replace(/[^\d.-]/g, ""))
          : typeof priceValue === "number"
            ? priceValue
            : 0;

      const currency = row.original.Currency === "USD" ? "USD" : "VND";

      const formattedPrice = new Intl.NumberFormat(
        currency === "USD" ? "en-US" : "vi-VN",
        {
          style: "currency",
          currency,
        }
      ).format(price);

      return (
        <div className="text-left">{price >= 0 ? formattedPrice : "—"}</div>
      );
    },
  },
  {
    id: "status",
    accessorKey: "Status",
    header: "TRẠNG THÁI",
    meta: {
      label: "Trạng thái",
    },
    cell: ({ cell }) => {
      const status = cell.getValue<string>() ?? "";

      const statusMap: Record<string, { label: string; className: string }> = {
        ACT: {
          label: "Hoạt động",
          className: "bg-green-100 text-green-800 border-green-200",
        },
        INA: {
          label: "Ngưng hoạt động",
          className: "bg-gray-100 text-gray-800 border-gray-200",
        },
        PND: {
          label: "Chờ áp dụng",
          className: "bg-yellow-100 text-yellow-800 border-yellow-200",
        },
      };

      const { label, className } = statusMap[status] ?? {
        label: "Không xác định",
        className: "bg-red-100 text-red-800 border-red-200",
      };

      return (
        <Badge variant="outline" className={`${className} w-30`}>
          {label}
        </Badge>
      );
    },
  },
  {
    id: "createdBy",
    accessorKey: "CreatedBy",
    header: "NGƯỜI TẠO",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
    meta: {
      label: "Người tạo",
    },
  },
  {
    id: "date",
    accessorKey: "Date",
    header: "NGÀY TẠO",
    cell: ({ cell }) => {
      const value = cell.getValue<string>();
      return <div>{dayjs(value).format("DD/MM/YYYY")}</div>;
    },
    meta: {
      label: "Ngày tạo",
    },
  },
  {
    id: "note",
    accessorKey: "Note",
    header: "GHI CHÚ",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
    meta: {
      label: "Ghi chú",
    },
  },
  {
    id: "actions",
    size: 100,
    cell: ({ row }) => (
      <Button
        variant="ghost"
        className="text-red-600 hover:text-red-800 p-2 h-15 w-15 cursor-pointer"
        onClick={() => onDelete?.(row.original)}
      >
        <Trash2 className="w-[32px] h-[32px] cursor-pointer" />
      </Button>
    ),
  },
];
