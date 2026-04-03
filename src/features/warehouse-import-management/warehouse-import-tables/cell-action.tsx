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
  IconDotsVertical,
  IconEdit,
  IconTrash,
  IconEye,
} from "@tabler/icons-react";
import { useState } from "react";
import { AlertModal } from "@/components/modal/alert-modal";

interface CellActionProps {
  data: any;
  onView?: (data: any) => void;
  onEdit?: (data: any) => void;
  onDelete?: (data: any) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onView,
  onEdit,
  onDelete,
}) => {
  const [openConfirm, setOpenConfirm] = useState(false);

  const handleView = () => onView?.(data);
  const handleEdit = () => onEdit?.(data);
  const handleDelete = () => setOpenConfirm(true);

  const handleConfirmDelete = () => {
    onDelete?.(data);
    setOpenConfirm(false);
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0 cursor-pointer">
            <span className="sr-only">Open menu</span>
            <IconDotsVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
          <DropdownMenuItem onClick={handleView}>
            <IconEye className="mr-2 h-4 w-4" /> Xem chi tiết
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEdit}>
            <IconEdit className="mr-2 h-4 w-4" /> Chỉnh sửa
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDelete}>
            <IconTrash className="mr-2 h-4 w-4" /> Hủy phiếu
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertModal
        title={`Bạn có chắc muốn hủy phiếu "${data?.code}"?`}
        isOpen={openConfirm}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleConfirmDelete}
        loading={false}
      />
    </>
  );
};
