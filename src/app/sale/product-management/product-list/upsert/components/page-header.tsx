"use client";
import { Boxes, ArrowLeft, Plus, Printer, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface PageHeaderProps {
  isEdit: boolean;
  isCombo?: boolean;
  onBack: () => void;
  onCreateAndPrint: () => void;
  onSubmit: () => void;
  isCreating: boolean;
  isUpdating: boolean;
  isSubmitting: boolean;
  pageAlert?: {
    variant: "success" | "destructive" | "default";
    title: string;
    message?: string;
  } | null;
}

export function PageHeader({
  isEdit,
  isCombo = false,
  onBack,
  onCreateAndPrint,
  onSubmit,
  isCreating,
  isUpdating,
  isSubmitting,
  pageAlert,
}: PageHeaderProps) {
  const title = isCombo 
    ? (isEdit ? "CHỈNH SỬA GÓI SẢN PHẨM" : "TẠO GÓI SẢN PHẨM")
    : (isEdit ? "CHỈNH SỬA SẢN PHẨM" : "TẠO SẢN PHẨM");
  
  const description = isCombo
    ? "Cho phép người dùng tạo mới gói sản phẩm với các sản phẩm con"
    : isEdit
    ? "Cập nhật thông tin sản phẩm"
    : "Cho phép người dùng tạo mới sản phẩm, gói sản phẩm, dịch vụ";

  const printButtonText = isCombo
    ? (isEdit ? "Lưu và in mã vạch" : "Tạo mới và in mã vạch")
    : (isEdit ? "Lưu và in mã vạch" : "Tạo mới và in mã vạch");

  const submitButtonText = isEdit
    ? (isUpdating || isSubmitting ? "Đang lưu..." : "Lưu thay đổi")
    : (isCreating || isSubmitting ? "Đang lưu..." : "Tạo mới");

  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Boxes className="w-8 h-8" />
          {title}
        </h1>
        <p className="text-muted-foreground mt-1">
          {description}
        </p>
        {pageAlert && (
          <div className="mt-3 max-w-xl">
            <Alert
              variant={
                pageAlert.variant === "success"
                  ? "default"
                  : pageAlert.variant
              }
            >
              <AlertTitle>{pageAlert.title}</AlertTitle>
              {pageAlert.message ? (
                <AlertDescription>{pageAlert.message}</AlertDescription>
              ) : null}
            </Alert>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          onClick={onBack}
          className="cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại danh sách sản phẩm
        </Button>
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
