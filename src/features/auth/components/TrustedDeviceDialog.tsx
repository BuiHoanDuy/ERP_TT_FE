import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface TrustedDeviceDialogProps {
  open: boolean;
  onTrust?: () => void;
  onSkip?: () => void;
  loading?: boolean;
  onClose?: () => void;
  devices?: any[];
  isLoading?: boolean;
}

export default function TrustedDeviceDialog({
  open,
  onTrust,
  onSkip,
  loading,
  onClose,
  isLoading,
}: TrustedDeviceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose?.()}>
      <DialogContent
        className="max-w-md top-36 left-[calc(100%-250px)]!"
        hideCloseButton
      >
        <DialogHeader>
          <DialogTitle id="trusted-device-title">
            Bạn có muốn đánh dấu thiết bị này là tin cậy?
          </DialogTitle>
          <DialogDescription>
            Nếu bạn chọn tin cậy, bạn sẽ không cần xác thực lại trên thiết bị
            này trong tương lai.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="text-center mb-3">Đang lưu thiết bị...</div>
        ) : null}
        <DialogFooter>
          {onSkip && (
            <Button variant="outline" onClick={onSkip} style={{ minWidth: 90 }}>
              Để sau
            </Button>
          )}
          {onTrust && (
            <Button
              onClick={onTrust}
              disabled={loading}
              className="bg-green-700 text-white"
              style={{ minWidth: 120 }}
            >
              {loading ? "Đang lưu..." : "Tin cậy thiết bị"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
