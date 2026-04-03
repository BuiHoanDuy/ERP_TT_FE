/* eslint-disable @typescript-eslint/ban-types */
"use client";

import { Customer } from "@/types/customer";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  IconTrash,
  IconEye,
  IconDotsVertical,
  IconEdit,
} from "@tabler/icons-react";

interface CellActionProps {
  data: Customer;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onViewChildren: (customer: Customer) => void;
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
          <IconDotsVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleViewChildren}>
          <IconEye className="h-4 w-4" />
          Xem chi tiết
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEdit}>
          <IconEdit className="h-4 w-4" />
          Chỉnh sửa
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete}>
          <IconTrash className="h-4 w-4" />
          Xoá
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
