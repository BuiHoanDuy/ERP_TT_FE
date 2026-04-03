"use client";

import React, { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormModal } from "@/components/ui/form-modal";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddSupplierGroupMutation,
  useUpdateSupplierGroupMutation,
} from "@/store/features/supplier/supplierApi";
import { SupplierGroup } from "@/types/supplier";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import { supplierGroupSchema } from "@/utils";

type SupplierGroupFormValues = z.infer<typeof supplierGroupSchema>;

interface RoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: SupplierGroup;
  codeTypeId: string;
}

export const SupplierGroupFormModal: React.FC<RoleFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialData,
  codeTypeId,
}) => {
  const isEditMode = Boolean(initialData);

  const [addSupplierGroup] = useAddSupplierGroupMutation();
  const [updateSupplierGroup] = useUpdateSupplierGroupMutation();

  const form = useForm<SupplierGroupFormValues>({
    resolver: zodResolver(supplierGroupSchema),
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

  const onSubmit = async (data: SupplierGroupFormValues) => {
    let response;
    try {
      if (isEditMode && initialData) {
        response = await updateSupplierGroup({
          id: initialData?.Id,
          body: {
            Code: data.code,
            DisplayAs: data.displayAs,
            Description: data.description ?? "",
            CodeTypeId: codeTypeId,
          },
        }).unwrap();

        toast.success(response.message);
      } else {
        response = await addSupplierGroup({
          body: {
            Code: data.code,
            DisplayAs: data.displayAs,
            Description: data.description ?? "",
            CodeTypeId: codeTypeId,
          },
        }).unwrap();
        toast.success(response.message);
      }
      onSuccess();
      reset();
      onClose();
    } catch (error: any) {
      toast.error(error.data.message);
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
        isEditMode ? "Cập nhật nhóm nhà cung cấp" : "Tạo mới nhóm nhà cung cấp"
      }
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
                    Mã nhóm nhà cung cấp <span className="text-red-500">*</span>{" "}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent
                          side="right"
                          align="start"
                          className="max-w-xs bg-blue-100 text-gray-800 shadow-md"
                        >
                          <div className="w-35 h-45 flex items-center justify-center p-2">
                            <p className="text-center text-sm">
                              Mã danh mục phải bắt đầu bằng chữ cái, kết thúc
                              bằng chữ hoặc số. Chỉ được chứa chữ cái không dấu,
                              số, dấu gạch dưới (_), dấu chấm (.) và dấu gạch
                              ngang (-)
                            </p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </FormLabel>

                  <FormControl>
                    <Input
                      placeholder="Nhập mã nhóm nhà cung cấp"
                      {...field}
                      maxLength={100}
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
                  <FormLabel>
                    Tên nhóm nhà cung cấp{" "}
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập tên nhóm nhà cung cấp"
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
                      placeholder="Nhập mô tả nhóm nhà cung cấp"
                      className="w-full"
                      rows={4}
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
