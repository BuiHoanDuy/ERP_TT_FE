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
  IconCheck,
  IconLock,
  IconLockOpen,
} from "@tabler/icons-react";
import { DiscountData } from "@/types/discount";
import { useGetDiscountStatusQuery } from "@/store/features/code/codeApi";

interface CellActionProps {
  data: DiscountData;
  onEdit?: (row: DiscountData) => void;
  onDelete?: (row: DiscountData) => void;
  onApply?: (row: DiscountData) => void;
  onPause?: (row: DiscountData) => void;
  onActivate?: (row: DiscountData) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onEdit,
  onDelete,
  onApply,
  onPause,
  onActivate,
}) => {
  const { data: discountStatusData } = useGetDiscountStatusQuery();

  const statusOptions = discountStatusData?.data || [];
  const pendingStatus = statusOptions.find((s) => s.Code === "PND");
  const activeStatus = statusOptions.find((s) => s.Code === "ACT");
  const inactiveStatus = statusOptions.find((s) => s.Code === "INA");

  const isPending = data.status?.code === pendingStatus?.Code;
  const isActive = data.status?.code === activeStatus?.Code;
  const isInactive = data.status?.code === inactiveStatus?.Code;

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
          {(() => {
            const canUpdate =
              isPending ||
              ((isActive || isInactive) && (data.usageCount ?? 0) === 0);
            return (
              canUpdate && (
                <DropdownMenuItem onClick={() => onEdit?.(data)}>
                  <IconEdit className="mr-2 h-4 w-4" /> Cập nhật
                </DropdownMenuItem>
              )
            );
          })()}
          {isPending && (
            <>
              <DropdownMenuItem onClick={() => onApply?.(data)}>
                <IconCheck className="mr-2 h-4 w-4" /> Áp dụng
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete?.(data)}>
                <IconTrash className="mr-2 h-4 w-4" /> Xóa
              </DropdownMenuItem>
            </>
          )}
          {isActive && (
            <DropdownMenuItem onClick={() => onPause?.(data)}>
              <IconLock className="mr-2 h-4 w-4" /> Ngưng hoạt động
            </DropdownMenuItem>
          )}
          {isInactive && (
            <DropdownMenuItem onClick={() => onActivate?.(data)}>
              <IconLockOpen className="mr-2 h-4 w-4" /> Kích hoạt
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
