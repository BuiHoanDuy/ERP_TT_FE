"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/ui/form-modal";
import { Loading } from "@/components/ui/loading";
import { UploadIcon } from "@radix-ui/react-icons";

import { ACCEPTED_IMPORT_FILE_TYPES } from "@/utils/constants";
import { validateImportFile } from "@/utils/validation";
import {
  useImportEmployeesMutation,
  useGetEmployeeImportTemplateMutation,
} from "@/store/features/employees/employeeApi";
import type { EmployeeImportResponse } from "@/types/employee";
import type { BaseResponse } from "@/types/response";
import { toast } from "sonner";

interface EmployeeImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormData {
  file: File | null;
}

export default function EmployeeImportModal({
  isOpen,
  onClose,
}: EmployeeImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importResult, setImportResult] =
    useState<BaseResponse<EmployeeImportResponse> | null>(null);

  const form = useForm<FormData>({ defaultValues: { file: null } });
  const file = form.watch("file");

  const [importEmployees, { isLoading }] = useImportEmployeesMutation();
  const [getTemplate, { isLoading: downloading }] =
    useGetEmployeeImportTemplateMutation();

  const handleFileProcess = async (file: File) => {
    const validationError = validateImportFile(file);
    if (validationError) {
      form.setError("file", { message: validationError });
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      const result = await importEmployees(formData).unwrap();

      if (result.succeeded) {
        toast.success(
          `Import thành công! Đã thêm ${result.data?.summary?.successful || 0} nhân viên.`
        );
        setImportResult(result);
        form.reset();
      } else {
        toast.error(result.message || "Import thất bại");
        if (result.data?.errors) {
          setImportResult(result);
        }
      }
    } catch (error: any) {
      console.error("Import failed:", error);
      const errorMessage = error?.data?.message || "Có lỗi xảy ra khi import";
      toast.error(errorMessage);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleClose = () => {
    form.reset();
    setImportResult(null);
    onClose();
  };

  const handleDownloadTemplate = async () => {
    try {
      const blob = await getTemplate().unwrap();
      if (blob) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "employee_template.xlsx";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success("Tải template thành công!");
      }
    } catch (error) {
      console.error("Download template failed:", error);
      toast.error("Không thể tải template. Vui lòng thử lại!");
    }
  };

  return (
    <FormModal
      className="max-w-3xl"
      title="Import nhân viên"
      description="Tải lên file Excel để import danh sách nhân viên"
      isOpen={isOpen}
      onClose={handleClose}
      onSubmit={undefined}
      isSubmitting={isLoading}
      showFooter={!importResult}
    >
      <Form {...form}>
        <form className="space-y-4">
          {!importResult && (
            <>
              {isLoading && (
                <div className="py-8">
                  <Loading
                    size="lg"
                    variant="primary"
                    text="Đang xử lý file..."
                    className="text-center"
                  />
                </div>
              )}

              {!isLoading && (
                <FormField
                  control={form.control}
                  name="file"
                  render={() => (
                    <FormItem>
                      <FormLabel>Chọn file</FormLabel>
                      <FormControl>
                        {file == null ? (
                          <div
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleFileDrop}
                            className="border-2 border-dashed border-gray-300 p-6 text-center rounded-md cursor-pointer hover:border-gray-400 transition-colors"
                          >
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept={ACCEPTED_IMPORT_FILE_TYPES.join(",")}
                              onChange={handleFileChange}
                              className="hidden"
                            />
                            <div className="flex flex-col items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isLoading}
                              >
                                <UploadIcon className="mr-2 h-4 w-4" />
                                Tải lên file
                              </Button>
                              <p className="text-xs text-gray-500 mt-2">
                                File import phải đúng định dạng template hệ
                                thống.
                                <button
                                  type="button"
                                  className="underline text-blue-600 font-medium ml-1 disabled:opacity-60 cursor-pointer"
                                  onClick={handleDownloadTemplate}
                                  disabled={downloading}
                                >
                                  {downloading
                                    ? "Đang tải..."
                                    : "Tải template tại đây"}
                                </button>
                              </p>
                              <p className="text-xs text-gray-500">
                                Chỉ hỗ trợ file .xlsx, .xls (tối đa 10MB)
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                            <span className="text-sm font-medium">
                              {file.name}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                form.setValue("file", null);
                                if (fileInputRef.current) {
                                  fileInputRef.current.value = "";
                                }
                              }}
                            >
                              Xóa
                            </Button>
                          </div>
                        )}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </>
          )}

          {/* Import Result */}
          {importResult && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                <h4 className="font-semibold text-green-800">
                  Kết quả import:
                </h4>
                <p className="text-green-700">
                  Thành công: {importResult.data?.summary?.successful || 0} nhân
                  viên
                </p>
                <p className="text-red-700">
                  Thất bại: {importResult.data?.summary?.failed || 0} nhân viên
                </p>
                <p className="text-gray-600">
                  Tổng cộng: {importResult.data?.summary?.total || 0} nhân viên
                </p>
                {importResult.data?.errors &&
                  importResult.data.errors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-red-700 font-medium">Lỗi:</p>
                      <ul className="text-sm text-red-600 list-disc list-inside">
                        {importResult.data.errors.map(
                          (error: string, index: number) => (
                            <li key={index}>{error}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                {importResult.data?.failedRows &&
                  importResult.data.failedRows.length > 0 && (
                    <div className="mt-2">
                      <p className="text-red-700 font-medium">Dòng lỗi:</p>
                      <ul className="text-sm text-red-600 list-disc list-inside">
                        {importResult.data.failedRows.map(
                          (row: any, index: number) => (
                            <li key={index}>
                              Dòng {row.rowIndex}: {row.error}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={handleClose}>
                  Đóng
                </Button>
              </div>
            </div>
          )}
        </form>
      </Form>
    </FormModal>
  );
}
