"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "../ui/modal";
import { Spinner } from "@/components/ui/spinner";

interface AlertModalProps {
  title?: string;
  description?: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  className?: string;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  title = "Bạn có chắc chắn?",
  description = "Hành động này không thể hoàn tác.",
  isOpen,
  onClose,
  onConfirm,
  loading,
  className,
}) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <Modal
      title={title}
      description={description}
      isOpen={isOpen}
      onClose={onClose}
    >
      <div className="flex w-full items-center justify-end space-x-2 pt-6">
        <Button
          disabled={loading}
          variant="outline"
          onClick={onClose}
          className="hover:cursor-pointer"
        >
          Hủy
        </Button>
        <Button
          disabled={loading}
          variant="destructive"
          onClick={onConfirm}
          className={`bg-red-600 hover:bg-red-600/80 hover:cursor-pointer ${className || ""}`}
        >
          {loading ? <Spinner /> : "Xác nhận"}
        </Button>
      </div>
    </Modal>
  );
};
