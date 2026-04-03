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
  IconSettings,
} from "@tabler/icons-react";
import { Role } from "@/types/role";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

interface CellActionProps {
  data: Role;
  onEdit?: (role: Role) => void;
  onDelete?: (role: Role) => void;
  onEditRole?: (role: Role) => void;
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

  const handleManagePermission = useCallback(
    (role: Role) => {
      const url = `/system/role-management/role-list/${role.id}`;
      router.push(url);
    },
    [router]
  );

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

        <DropdownMenuItem onClick={() => handleManagePermission(data)}>
          <IconSettings className="mr-2 h-4 w-4" /> Quản lý quyền
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEdit}>
          <IconEdit className="mr-2 h-4 w-4" /> Cập nhật
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete}>
          <IconTrash className="mr-2 h-4 w-4" /> Xóa
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
