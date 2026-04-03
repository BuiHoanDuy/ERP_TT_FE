"use client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IconEdit,
  IconDotsVertical,
  IconTrash,
  IconPlus,
} from "@tabler/icons-react";
import { DepartmentTreeNode } from "@/types/department-api";

interface CellActionProps {
  data: DepartmentTreeNode;
  onAdd?: (parent?: DepartmentTreeNode) => void;
  onEdit?: (department: DepartmentTreeNode) => void;
  onDelete?: (department: DepartmentTreeNode) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onAdd,
  onEdit,
  onDelete,
}) => {
  const handleAdd = () => {
    if (onAdd) {
      onAdd(data);
    }
  };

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

  const isInactive = data.Status === "INA";

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0 cursor-pointer">
          <span className="sr-only">Open menu</span>
          <IconDotsVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {
          <DropdownMenuItem
            onClick={handleAdd}
            disabled={isInactive}
            className={isInactive ? "opacity-50 cursor-not-allowed" : ""}
          >
            <IconPlus className="mr-2 h-4 w-4" />
            Thêm
            {isInactive && (
              <span className="ml-2 text-xs text-muted-foreground">
                (Phòng ban không hoạt động)
              </span>
            )}
          </DropdownMenuItem>
        }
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
