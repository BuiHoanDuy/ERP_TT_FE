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
  IconKey,
  IconSettings,
  IconMail,
} from "@tabler/icons-react";
import { User } from "@/types/user";
import { useResetPasswordMutation } from "@/store/features/user/userApi";
import { toast } from "sonner";
import { useState } from "react";
import { AlertModal } from "@/components/modal/alert-modal";
import { useResendActivateMutation } from "@/store/features/auth/authApi";
import { STATUS } from "@/utils/constants";
import { Unlock } from "lucide-react";

interface CellActionProps {
  data: User;
  onEdit?: (user: User) => void;
  onDelete?: (user: User) => void;
  onEditRole?: (user: User) => void;
  onUnlock?: (user: User) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onEdit,
  onDelete,
  onEditRole,
  onUnlock,
}) => {
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [resendActivate, { isLoading: isResending }] =
    useResendActivateMutation();
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openResendModal, setOpenResendModal] = useState(false);
  const isShowResendEmail =
    data.status === STATUS.PENDING || data.status === STATUS.ACTIVATING;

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

  const handleResetPasswordClick = () => {
    if (data.status !== "ACT") {
      toast.error("Tài khoản cần ở trạng thái đang hoạt động mới có thể reset");
      return;
    }
    setOpenConfirm(true);
  };

  const handleUnlock = () => {
    if (onUnlock) {
      onUnlock(data);
    }
  };

  const handleConfirmResetPassword = async () => {
    const res = await resetPassword({ id: data.id });
    const { succeeded, code, message } = res?.data || {};
    if (succeeded) {
      toast.success("Đã reset mật khẩu và gửi email!");
    } else if (code === "ADMIN_REQUIRED") {
      toast.error("Cần có quyền quản trị để thực hiện thao tác này");
    } else {
      toast.error(message || "Reset mật khẩu thất bại");
    }
    setOpenConfirm(false);
  };

  const handleConfirmResendActivate = async () => {
    const res = await resendActivate({ email: data.email }).unwrap();
    if (res?.succeeded) {
      toast.success("Đã gửi lại email kích hoạt!");
    } else if (res?.code === "ADMIN_REQUIRED") {
      toast.error("Cần có quyền quản trị để thực hiện thao tác này");
    } else {
      toast.error(res?.message || "Gửi lại email kích hoạt thất bại");
    }
    setOpenResendModal(false);
  };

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
        <DropdownMenuItem onClick={() => onEditRole?.(data)}>
          <IconSettings className="mr-2 h-4 w-4" /> Sửa vai trò
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEdit}>
          <IconEdit className="mr-2 h-4 w-4" /> Cập nhật
        </DropdownMenuItem>
        {data.status === STATUS.BANNED && (
          <DropdownMenuItem onClick={handleUnlock}>
            <Unlock className="mr-2 h-4 w-4" /> Mở khóa
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={handleDelete}>
          <IconTrash className="mr-2 h-4 w-4" /> Xóa
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleResetPasswordClick}
          disabled={isLoading}
        >
          <IconKey className="mr-2 h-4 w-4" />
          {isLoading ? "Đang gửi..." : "Reset mật khẩu"}
        </DropdownMenuItem>
        {isShowResendEmail && (
          <DropdownMenuItem onClick={() => setOpenResendModal(true)}>
            <IconMail className="mr-2 h-4 w-4" />
            Gửi mail kích hoạt
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
      <AlertModal
        title={`Reset mật khẩu cho người dùng "${data.displayName}"?`}
        isOpen={openConfirm}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleConfirmResetPassword}
        loading={isLoading}
      />
      <AlertModal
        title={`Gửi lại email kích hoạt cho "${data.displayName}"?`}
        isOpen={openResendModal}
        onClose={() => setOpenResendModal(false)}
        onConfirm={handleConfirmResendActivate}
        loading={isResending}
      />
    </DropdownMenu>
  );
};
