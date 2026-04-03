import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  IconEdit,
  IconTrash,
  IconLock,
  IconLockOpen,
  IconDotsVertical,
} from "@tabler/icons-react";
import { FlattenedRoleFunction } from "@/types/role-function";
import { STATUS } from "@/utils/constants";

interface PermissionCellActionProps {
  func: FlattenedRoleFunction;
  onEdit: (roleFunctionId: string) => void;
  onDelete: (roleFunctionId: string) => void;
  onToggleStatus: (roleFunctionId: string, status: string) => void;
}

export const PermissionCellAction: React.FC<PermissionCellActionProps> = ({
  func,
  onEdit,
  onDelete,
  onToggleStatus,
}) => {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-8 w-8 p-0"
          aria-label="Mở menu thao tác quyền"
        >
          <span className="sr-only">Open menu</span>
          <IconDotsVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onEdit(func.roleFunctionId || "")}>
          <IconEdit className="mr-2 h-4 w-4" aria-hidden /> Sửa
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDelete(func.roleFunctionId || "")}>
          <IconTrash className="mr-2 h-4 w-4 " aria-hidden /> Xóa
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onToggleStatus(func.roleFunctionId || "", func.status)}
        >
          {func.status === STATUS.ACTIVE ? (
            <>
              <IconLock className="mr-2 h-4 w-4" aria-hidden /> Vô hiệu hóa
            </>
          ) : (
            <>
              <IconLockOpen className="mr-2 h-4 w-4" aria-hidden /> Kích hoạt
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
