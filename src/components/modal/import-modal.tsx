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
import { toast } from "sonner";
import type {
  ImportSummaryBase,
  GenericImportResponse,
  ImportFormRequest,
} from "@/types/importExcel";

interface ImportModalProps<
  TItem,
  TSummary extends ImportSummaryBase = ImportSummaryBase,
> {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title?: string;
  description?: string;
  templateFileName?: string;
  templateDescription?: string;
  importMutation: {
    mutateAsync: (
      formData: FormData
    ) => Promise<GenericImportResponse<TItem, TSummary>>;
    isLoading: boolean;
  };
  getTemplateMutation: {
    mutateAsync: () => Promise<Blob>;
    isLoading: boolean;
  };
  ResultTableComponent: React.ComponentType<{ results: TItem[] }>;
}

export default function ImportModal<
  TItem,
  TSummary extends ImportSummaryBase = ImportSummaryBase,
>({
  isOpen,
  onClose,
  onSuccess,
  title = "Import dữ liệu",
  description = "Tải lên file .csv hoặc .xlsx để nhập dữ liệu",
  templateFileName = "import_template.xlsx",
  templateDescription = "File import phải đúng định dạng template hệ thống.",
  importMutation,
  getTemplateMutation,
  ResultTableComponent,
}: ImportModalProps<TItem, TSummary>) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importResult, setImportResult] = useState<GenericImportResponse<
    TItem,
    TSummary
  > | null>(null);

  const form = useForm<ImportFormRequest>({
    defaultValues: { file: undefined },
  });
  const file = form.watch("file");

  const { mutateAsync: importData, isLoading } = importMutation;
  const { mutateAsync: getTemplate, isLoading: downloading } =
    getTemplateMutation;

  const handleFileProcess = async (file: File) => {
    const error = validateImportFile(file);
    if (error) {
      form.setError("file", { message: error });
      return;
    }

    form.clearErrors("file");
    form.setValue("file", file);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const result = await importData(formData);

      setImportResult(result);

      if (
        result.succeeded &&
        result.data?.summary?.success &&
        result.data.summary.success > 0
      ) {
        toast.success(result.message || "Import thành công");
        onSuccess?.();
      }
    } catch (err: any) {
      console.error("Import error:", err);
      if (err?.data?.message) {
        setImportResult(err.data);
      } else {
        toast.error("Lỗi import dữ liệu hoặc template bị sai định dạng");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      const blob = await getTemplate();

      if (blob) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = templateFileName;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Template download error:", error);
    }
  };

  return (
    <FormModal
      className="max-w-4xl"
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      description={description}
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
                              onChange={handleFileSelect}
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
                                {templateDescription}
                                <button
                                  type="button"
                                  className="underline text-blue-600 font-medium ml-1 disabled:opacity-60 cursor-pointer"
                                  onClick={handleDownloadTemplate}
                                  disabled={downloading}
                                >
                                  {downloading
                                    ? "Đang tải..."
                                    : "Tải template mẫu"}
                                </button>
                              </p>
                              <p className="text-sm mt-2 text-gray-500">
                                hoặc kéo thả vào khu vực này
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-green-700">
                                {file.name}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => form.setValue("file", undefined)}
                                disabled={isLoading}
                              >
                                Chọn lại
                              </Button>
                            </div>
                            <p className="text-xs text-gray-500">
                              File đã được chọn. Bạn có thể chọn lại file khác.
                            </p>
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

          {importResult && (
            <div className="space-y-2">
              {importResult.succeeded === false ? (
                <div className="text-center py-8">
                  <div className="text-red-600 font-semibold text-lg mb-2">
                    Import thất bại
                  </div>
                  <div className="text-red-600 font-medium">
                    {importResult.message}
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-center">
                    <p className="font-semibold text-lg">Kết quả import</p>
                    <p className="text-sm">
                      Tổng: {importResult.data?.summary?.total ?? 0} | Thành
                      công: {importResult.data?.summary?.success ?? 0} | Thất
                      bại: {importResult.data?.summary?.failure ?? 0}
                    </p>
                    <p className="text-sm text-gray-500">
                      {importResult.message}
                    </p>
                  </div>
                  <div className="max-h-[60vh] overflow-y-auto">
                    {importResult.data && (
                      <ResultTableComponent
                        results={importResult.data.results}
                      />
                    )}
                  </div>
                </>
              )}
              <div className="flex justify-end gap-2 mt-2">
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
