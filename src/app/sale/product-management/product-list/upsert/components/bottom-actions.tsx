"use client";
import { Button } from "@/components/ui/button";
import { Plus, Printer, Save } from "lucide-react";

interface BottomActionsProps {
  isEdit: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isSubmitting: boolean;
  onCreateAndPrint: () => void;
  onSubmit: () => void;
}

export function BottomActions({
  isEdit,
  isCreating,
  isUpdating,
  isSubmitting,
  onCreateAndPrint,
  onSubmit,
}: BottomActionsProps) {
  const printButtonText = isEdit ? "Lưu và in mã vạch" : "Tạo mới và in mã vạch";
  const submitButtonText = isEdit
    ? (isUpdating || isSubmitting ? "Đang lưu..." : "Lưu thay đổi")
    : (isCreating || isSubmitting ? "Đang lưu..." : "Tạo mới");

  return (
    <div className="mt-8 border-t bg-white">
      <div className="px-4 py-4 flex items-center justify-end gap-2">
        <Button
          variant="outline"
          className="cursor-pointer"
          onClick={onCreateAndPrint}
          disabled={false}
        >
          <Printer className="w-4 h-4 mr-2" />
          {printButtonText}
        </Button>
        <Button
          onClick={onSubmit}
          disabled={isCreating || isUpdating || isSubmitting}
          className="cursor-pointer"
        >
          {isEdit ? (
            <Save className="w-4 h-4 mr-2" />
          ) : (
            <Plus className="w-4 h-4 mr-2" />
          )}
          {submitButtonText}
        </Button>
      </div>
    </div>
  );
}
