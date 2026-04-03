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
  IconToggleLeft,
  IconToggleRight,
  IconHistory,
} from "@tabler/icons-react";
import { Voucher } from "@/types/voucher";
import { STATUS } from "@/utils/constants";
import { useRouter } from "next/navigation";

interface CellActionProps {
  data: Voucher;
  onEdit?: (voucher: Voucher) => void;
  onDelete?: (voucher: Voucher) => void;
  onChangeStatus?: (voucher: Voucher, newStatus: string) => void;
  onViewVoucherHistory?: (voucher: Voucher) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onEdit,
  onDelete,
  onChangeStatus,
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

  const router = useRouter();

  const handleViewVoucherHistory = () => {
    router.push(`/sale/promotion-management/voucher-management/${data.id}`);
  };

  const hasUsers = data.hasUsage === true;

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
        {onEdit && !hasUsers && (
          <DropdownMenuItem onClick={handleEdit}>
            <IconEdit className="mr-2 h-4 w-4" /> Chỉnh sửa thông tin
          </DropdownMenuItem>
        )}
        {onDelete && (
          <DropdownMenuItem onClick={handleDelete}>
            <IconTrash className="mr-2 h-4 w-4" /> Xóa voucher
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handleViewVoucherHistory}>
          <IconHistory className="mr-2 h-4 w-4" /> Xem lịch sử
        </DropdownMenuItem>
        {data.status === STATUS.PENDING && (
          <DropdownMenuItem
            onClick={() => onChangeStatus && onChangeStatus(data, "ACT")}
          >
            <IconToggleRight className="mr-2 h-4 w-4" /> Duyệt voucher
          </DropdownMenuItem>
        )}
        {data.status === STATUS.ACTIVE && (
          <DropdownMenuItem
            onClick={() => onChangeStatus && onChangeStatus(data, "INA")}
          >
            <IconToggleLeft className="mr-2 h-4 w-4" /> Ngưng hoạt động
          </DropdownMenuItem>
        )}
        {data.status === STATUS.INACTIVE && (
          <DropdownMenuItem
            onClick={() => onChangeStatus && onChangeStatus(data, "ACT")}
          >
            <IconToggleRight className="mr-2 h-4 w-4" /> Kích hoạt
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
