"use client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IconEdit,
  IconDotsVertical,
  IconTrash,
  IconEye,
} from "@tabler/icons-react";
import { CustomerRank } from "@/types/customer";
import { useRouter } from "next/navigation";
interface CellActionProps {
  data: CustomerRank;
  onEdit?: (codeType: CustomerRank) => void;
  onDelete?: (codeType: CustomerRank) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onEdit,
  onDelete,
}) => {
  const router = useRouter();
  const handleEdit = () => {
    if (onEdit) {
      onEdit(data);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(data);
    }
  };

  const handleViewDetail = () => {
    const id = (data as CustomerRank).Id;
    const title =
      (data as CustomerRank).Title || (data as CustomerRank).Code || "";
    if (id) {
      const href = `/sale/customer-management/customer-rank-management/${id}/?title=${encodeURIComponent(title)}`;
      router.push(href);
    }
  };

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
        <DropdownMenuItem onClick={handleEdit}>
          <IconEdit className="mr-2 h-4 w-4" /> Cập nhật
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete}>
          <IconTrash className="mr-2 h-4 w-4" /> Xóa
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleViewDetail}>
          <IconEye className="mr-2 h-4 w-4" /> Xem chi tiết
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
