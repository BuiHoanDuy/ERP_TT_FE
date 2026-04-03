"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AlertModal } from "@/components/modal/alert-modal";
import { IconDotsVertical, IconTrash } from "@tabler/icons-react";
import { Device } from "@/types/device";
import { useState } from "react";
import { safeLocalStorage } from "@/utils/localStorage";

interface CellActionProps {
  data: Device;
  onRevoke?: (device: Device) => void;
  onEdit?: (device: Device) => void;
  onViewDetail?: (device: Device) => void;
}

export const CellAction: React.FC<CellActionProps> = ({ data, onRevoke }) => {
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const deviceId = safeLocalStorage.getItem("deviceId");
  const handleRevokeClick = () => {
    setShowRevokeDialog(true);
  };

  const handleRevokeConfirm = async () => {
    setLoading(true);
    try {
      if (onRevoke) {
        onRevoke(data);
      }
    } catch (error) {
      console.error("Error revoking device:", error);
    } finally {
      setLoading(false);
      setShowRevokeDialog(false);
    }
  };

  const handleRevokeCancel = () => {
    setShowRevokeDialog(false);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <IconDotsVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={handleRevokeClick}
            className="text-black hover:text-black hover:bg-gray-100"
            disabled={deviceId === data.deviceId}
          >
            <IconTrash className="h-4 w-4" />
            Thu hồi
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertModal
        title="Xác nhận thu hồi thiết bị"
        description="Bạn có chắc chắn muốn thu hồi thiết bị này không? Hành động này không thể hoàn tác."
        isOpen={showRevokeDialog}
        onClose={handleRevokeCancel}
        onConfirm={handleRevokeConfirm}
        loading={loading}
      />
    </>
  );
};
