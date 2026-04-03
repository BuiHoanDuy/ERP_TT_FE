"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { UserDeviceStats } from "@/types/user-device";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconDotsVertical } from "@tabler/icons-react";

interface CellActionProps {
  data: UserDeviceStats;
  onManage?: (user: UserDeviceStats) => void;
}

export const CellAction: React.FC<CellActionProps> = ({ data, onManage }) => {
  const router = useRouter();

  const handleManage = () => {
    if (onManage) {
      onManage(data);
    } else {
      router.push(
        `/system/user-management/user-device-management/user-device/${data.UserId}`
      );
    }
  };

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <IconDotsVertical className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleManage}>
          Quản lý thiết bị
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
