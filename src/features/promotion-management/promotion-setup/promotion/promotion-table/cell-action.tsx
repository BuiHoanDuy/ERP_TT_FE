"use client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Promotion } from "@/types/promotion";
import { STATUS } from "@/utils/constants";
import {
  IconEdit,
  IconDotsVertical,
  IconTrash,
  IconToggleLeft,
  IconToggleRight,
  IconCheck,
} from "@tabler/icons-react";
import { Eye } from "lucide-react";

interface CellActionProps {
  data: Promotion;
  onDelete?: (promotion: Promotion) => void;
  onEdit?: (promotion: Promotion) => void;
  onChangeStatus?: (promotion: Promotion, newStatus: string) => void;
  handleShowDetail?: (data: Promotion) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onDelete,
  onEdit,
  onChangeStatus,
  handleShowDetail,
}) => {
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

  const hasUsers = data.MaxUsage! - data.RemainingUses! < data.MaxUsage!;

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

        {data.Status === STATUS.PENDING && (
          <>
            <DropdownMenuItem onClick={handleEdit} className="cursor-pointer">
              <IconEdit className="mr-2 h-4 w-4" /> Chỉnh sửa
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="cursor-pointer">
              <IconTrash className="mr-2 h-4 w-4" /> Xóa
            </DropdownMenuItem>
            {data.HasDetails && (
              <DropdownMenuItem
                onClick={() =>
                  onChangeStatus && onChangeStatus(data, STATUS.ACTIVE)
                }
                className="cursor-pointer"
              >
                <IconCheck className="mr-2 h-4 w-4" /> Áp dụng
              </DropdownMenuItem>
            )}
          </>
        )}
        {data.Status === STATUS.ACTIVE && hasUsers && (
          <DropdownMenuItem
            onClick={() =>
              onChangeStatus && onChangeStatus(data, STATUS.INACTIVE)
            }
            className="cursor-pointer"
          >
            <IconToggleLeft className="mr-2 h-4 w-4" /> Tắt hoạt động
          </DropdownMenuItem>
        )}

        {data.Status === STATUS.ACTIVE && !hasUsers && (
          <>
            <DropdownMenuItem onClick={handleEdit} className="cursor-pointer">
              <IconEdit className="mr-2 h-4 w-4" /> Chỉnh sửa
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                onChangeStatus && onChangeStatus(data, STATUS.INACTIVE)
              }
              className="cursor-pointer"
            >
              <IconToggleLeft className="mr-2 h-4 w-4" /> Tắt hoạt động
            </DropdownMenuItem>
          </>
        )}

        {data.Status === STATUS.INACTIVE && (
          <DropdownMenuItem
            onClick={() =>
              onChangeStatus && onChangeStatus(data, STATUS.ACTIVE)
            }
            className="cursor-pointer"
          >
            <IconToggleRight className="mr-2 h-4 w-4" /> Bật hoạt động
          </DropdownMenuItem>
        )}
        {handleShowDetail && (
          <DropdownMenuItem
            onClick={() => handleShowDetail(data!)}
            className="cursor-pointer"
          >
            <Eye className="mr-2 h-4 w-4" /> Xem chi tiết
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
