"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface EndShiftConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function EndShiftConfirmModal({
  isOpen,
  onClose,
  onConfirm,
}: EndShiftConfirmModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold text-gray-900">
            Xác nhận kết thúc ca làm việc
          </DialogTitle>
          <DialogDescription className="text-center text-gray-600 mt-2">
            Bạn có chắc chắn muốn kết thúc ca làm việc để thực hiện rút tiền
            không?
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-yellow-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Lưu ý quan trọng
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <ul className="list-disc list-inside space-y-1">
                    <li>Ca làm việc hiện tại sẽ được kết thúc</li>
                    <li>
                      Bạn sẽ không thể tiếp tục bán hàng cho đến khi bắt đầu ca
                      mới
                    </li>
                    <li>
                      Hãy đảm bảo đã hoàn thành tất cả giao dịch trước khi rút
                      tiền
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onClose} className="px-6">
            Hủy bỏ
          </Button>
          <Button
            onClick={onConfirm}
            className="px-6 bg-blue-600 hover:bg-blue-700"
          >
            Kết thúc ca và rút tiền
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
