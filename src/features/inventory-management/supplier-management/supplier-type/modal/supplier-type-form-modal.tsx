"use client";

import React, { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormModal } from "@/components/ui/form-modal";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import {
  useAddSupplierTypeMutation,
  useUpdateSupplierTypeMutation,
} from "@/store/features/supplier/supplierApi";
import { useGetCodeTypesByGroupQuery } from "@/store/features/code-type/codeTypeApi";
import { toast } from "sonner";
const supplierTypeSchema = z.object({
  code: z
    .string()
    .min(1, "Mã loại nhà cung cấp không được để trống")
    .max(20, "Mã loại nhà cung cấp không được vượt quá 20 ký tự")
    .regex(
      /^[A-Za-z0-9](?:[A-Za-z0-9_]*[A-Za-z0-9])?$/,
      "Mã không đúng quy tắc"
    ),
  displayAs: z
    .string()
    .min(1, "Tên loại nhà cung cấp không được để trống")
    .max(100, "Tên loại nhà cung cấp không được vượt quá 100 ký tự"),
  description: z
    .string()
    .max(255, "Mô tả không được vượt quá 255 ký tự")
    .optional(),
});

type SupplierTypeFormValues = z.infer<typeof supplierTypeSchema>;

interface SupplierTypeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: {
    Id?: string;
    Code?: string;
    Title?: string;
    Description?: string;
  } | null;
}

export const SupplierTypeFormModal: React.FC<SupplierTypeFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}) => {
  const isEditMode = Boolean(initialData);
  // Try common groups that may contain SupplierType
  const { data: codeTypesSupplierGroup } = useGetCodeTypesByGroupQuery({
    group: "Supplier",
  });
  const { data: codeTypesInventoriesGroup } = useGetCodeTypesByGroupQuery({
    group: "inventories.suppliers",
  });
  const supplierTypeCodeTypeId =
    codeTypesSupplierGroup?.data?.find((ct) => ct.Name === "SupplierType")
      ?.Id ||
    codeTypesInventoriesGroup?.data?.find((ct) => ct.Name === "SupplierType")
      ?.Id;
  const [addSupplierType, { isLoading: isCreating }] =
    useAddSupplierTypeMutation();
  const [updateSupplierType, { isLoading: isUpdating }] =
    useUpdateSupplierTypeMutation();

  const form = useForm<SupplierTypeFormValues>({
    resolver: zodResolver(supplierTypeSchema),
    defaultValues: {
      code: initialData?.Code || "",
      displayAs: initialData?.Title || "",
      description: initialData?.Description || "",
    },
  });
  const { handleSubmit, reset } = form;

  useEffect(() => {
    if (isOpen) {
      reset({
        code: initialData?.Code || "",
        displayAs: initialData?.Title || "",
        description: initialData?.Description || "",
      });
    }
  }, [isOpen, initialData]);

  const onSubmit = async (values: SupplierTypeFormValues) => {
    if (!supplierTypeCodeTypeId) {
      toast.error(
        "Không tìm thấy CodeType 'SupplierType'. Vui lòng cấu hình trước."
      );
      return;
    }
    try {
      if (isEditMode && initialData?.Id) {
        await updateSupplierType({
          id: initialData.Id,
          body: {
            Code: values.code,
            DisplayAs: values.displayAs,
            Description: values.description || "",
            CodeTypeId: supplierTypeCodeTypeId,
          },
        }).unwrap();
        toast.success("Cập nhật loại nhà cung cấp thành công");
      } else {
        await addSupplierType({
          body: {
            Code: values.code,
            DisplayAs: values.displayAs,
            Description: values.description || "",
            CodeTypeId: supplierTypeCodeTypeId,
          },
        }).unwrap();
        toast.success("Thêm loại nhà cung cấp thành công");
      }
      onSuccess();
      reset();
      onClose();
    } catch (e: any) {
      toast.error(
        e?.data?.message ||
          (isEditMode
            ? "Cập nhật loại nhà cung cấp thất bại"
            : "Thêm loại nhà cung cấp thất bại")
      );
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      onSubmit={handleSubmit(onSubmit)}
      title={
        isEditMode ? "Cập nhật loại nhà cung cấp" : "Thêm mới loại nhà cung cấp"
      }
      description="Điền thông tin cho loại nhà cung cấp"
      isSubmitting={isCreating || isUpdating}
    >
      <FormProvider {...form}>
        <Form {...form}>
          <form className="space-y-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Mã loại <span className="text-red-500">*</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        className="max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
                      >
                        <div className="space-y-2">
                          <p className="text-xs ml-2 p-2">
                            Mã chỉ được chứa các ký tự A–Z, 0–9, dấu _ , . hoặc
                            -. Không dùng dấu tiếng Việt, khoảng trắng hoặc ký
                            tự đặc biệt khác.
                          </p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </FormLabel>

                  <FormControl>
                    <Input
                      placeholder="Nhập mã loại nhà cung cấp"
                      {...field}
                      maxLength={20}
                      value={field.value?.toUpperCase() || ""}
                      onChange={(e) =>
                        field.onChange(e.target.value.toUpperCase())
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="displayAs"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Tên loại <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập tên loại nhà cung cấp"
                      {...field}
                      maxLength={100}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập mô tả về loại nhà cung cấp"
                      className="w-full"
                      rows={4}
                      maxLength={255}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </FormProvider>
    </FormModal>
  );
};
