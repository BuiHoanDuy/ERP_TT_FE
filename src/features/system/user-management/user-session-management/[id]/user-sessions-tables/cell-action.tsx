"use client";
import { Button } from "@/components/ui/button";
import { UserSession } from "@/types/user-sessions";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { Modal } from "@/components/ui/modal";
import { useRevokeSessionByIdMutation } from "@/store/features/userSession/userSessionApi";
import { safeLocalStorage } from "@/utils/localStorage";

interface CellActionProps {
  data: UserSession;
}

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    "data" in error
  );
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [revokeSessionById, { isLoading }] = useRevokeSessionByIdMutation();
  const [, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const id = safeLocalStorage.getItem("deviceId");
      setCurrentDeviceId(id);
    } catch (_) {
      setCurrentDeviceId(null);
    }
  }, []);

  const isRevokedOrInactive =
    data.status === "INA" ||
    data.status === "REV" ||
    data.status === "EXP" ||
    data.status === "DEL";
  const isCurrentDevice =
    currentDeviceId != null && data.deviceId === currentDeviceId;
  const isDisabled = isLoading || isRevokedOrInactive || isCurrentDevice;

  const handleManage = async () => {
    setError(null);
    try {
      await revokeSessionById(data.id).unwrap();
      toast.success("Thu hồi thành công");
    } catch (err: unknown) {
      let message = "Thu hồi thất bại";
      if (isFetchBaseQueryError(err)) {
        const e = err as FetchBaseQueryError & {
          data?: { code?: string; message?: string };
        };
        message = e.data?.message ?? e.data?.code ?? message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
      toast.error(message);
    }
  };

  return (
    <>
      <div>
        <Button
          variant="destructive"
          className="h-8 px-4"
          onClick={() => setIsModalOpen(true)}
          disabled={isDisabled}
        >
          Thu Hồi
        </Button>
        <Modal
          title="Xác nhận thu hồi"
          description="Bạn có chắc chắn muốn thu hồi phiên đăng nhập này? Hành động này không thể hoàn tác."
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        >
          <div className="flex justify-end space-x-2 pt-6">
            <Button
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isDisabled}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                handleManage();
                setIsModalOpen(false);
              }}
              disabled={isDisabled}
            >
              {isLoading ? "Đang xử lý..." : "Thu Hồi"}
            </Button>
          </div>
        </Modal>
      </div>
    </>
  );
};
