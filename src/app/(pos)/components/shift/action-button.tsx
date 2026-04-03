"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ActionButtonsProps {
  onCancel: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  isConfirmDisabled?: boolean;
  className?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function ActionButtons({
  onCancel,
  onConfirm,
  isLoading = false,
  disabled = false,
  isConfirmDisabled = false,
  className,
  confirmLabel = "Xác nhận bắt đầu ca",
  cancelLabel = "Hủy",
}: ActionButtonsProps) {
  return (
    <div className={cn("w-full", className)}>
      {/* Separator */}
      <div className="w-full h-px bg-gray-300 mb-6"></div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mb-4">
        <Button
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={isLoading || disabled}
          className="px-8 py-3 text-lg cursor-pointer"
        >
          {cancelLabel}
        </Button>
        <Button
          size="lg"
          onClick={onConfirm}
          disabled={isLoading || disabled || isConfirmDisabled}
          className="px-8 py-3 text-lg cursor-pointer"
        >
          {isLoading ? "Đang xử lý..." : confirmLabel}
        </Button>
      </div>
    </div>
  );
}
