/* eslint-disable @typescript-eslint/ban-types */
"use client";

import { Function } from "@/types/function";
import { Edit, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CellActionProps {
  data: Function;
  onEdit: (func: Function) => void;
  onDelete: (func: Function) => void;
  onViewChildren: (func: Function) => void;
}

export function CellAction({
  data,
  onEdit,
  onDelete,
  onViewChildren,
}: CellActionProps) {
  const handleDelete = () => {
    onDelete(data);
  };

  const handleEdit = () => {
    onEdit(data);
  };

  const handleViewChildren = () => {
    onViewChildren(data);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <Edit className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleViewChildren}>
          <Edit className="mr-2 h-4 w-4" />
          Xem con
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Chỉnh sửa
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete}>
          <Trash className="mr-2 h-4 w-4 text-red-500" />
          Xoá
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
