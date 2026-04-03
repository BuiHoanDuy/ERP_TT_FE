"use client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconEdit, IconTrash, IconDotsVertical } from "@tabler/icons-react";
import { Eye } from "lucide-react";
import { Order } from "@/types/order";

interface CellActionProps {
  data: Order;
  onEdit?: (row: Order) => void;
  onDelete?: (row: Order) => void;
  onViewDetail?: (row: Order) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onEdit,
  onDelete,
  onViewDetail,
}) => {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0 cursor-pointer">
          <span className="sr-only">Open menu</span>
          <IconDotsVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onViewDetail?.(data)}>
          <Eye className="mr-2 h-4 w-4" /> Xem chi tiết
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit?.(data)} disabled={true}>
          <IconEdit className="mr-2 h-4 w-4" /> Cập nhật đơn hàng
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDelete?.(data)}>
          <IconTrash className="mr-2 h-4 w-4 " /> Hủy đơn hàng
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
