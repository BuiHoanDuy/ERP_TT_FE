"use client";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FORMAT_OPTIONS } from "@/constants/user-export-options";
import { UserExportRequest } from "@/types/userExcel";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { format: UserExportRequest["format"] }) => void;
  loading?: boolean;
  title?: string;
  formatOptions?: Array<{ label: string; value: UserExportRequest["format"] }>;
  description?: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  loading,
  title = "Xuất dữ liệu",
  formatOptions = FORMAT_OPTIONS,
  description,
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<{ format: UserExportRequest["format"] }>({
    defaultValues: { format: "xlsx" },
    mode: "onChange",
  });

  const handleFormSubmit = (data: { format: UserExportRequest["format"] }) => {
    onSubmit(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <p className="text-sm text-gray-600">{description}</p>
          )}
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="space-y-4">
            <div>
              <label className="block mb-1">
                Định dạng file <span className="text-red-500">*</span>
              </label>
              <Controller
                name="format"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {formatOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.format && (
                <span className="text-xs text-red-500">
                  {errors.format.message as string}
                </span>
              )}
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Đang xuất..." : "Xuất dữ liệu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
