"use client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconEdit, IconDotsVertical, IconTrash } from "@tabler/icons-react";
import { GetPositions } from "@/types/position";
import { useRouter } from "next/navigation";

interface CellActionProps {
  data: GetPositions;
  onDelete?: (codeType: GetPositions) => void;
}

export const CellAction: React.FC<CellActionProps> = ({ data, onDelete }) => {
  const router = useRouter();

  const handleEdit = () => {
    router.push(
      `/personnel/organization-management/position-management/edit/${data.Id}`
    );
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(data);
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
        <DropdownMenuItem onClick={handleEdit} className="cursor-pointer">
          <IconEdit className="mr-2 h-4 w-4" /> Cập nhật
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete} className="cursor-pointer">
          <IconTrash className="mr-2 h-4 w-4" /> Xóa
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
