"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { uomSchema, UomFormValues } from "@/utils/validation";
import { useAddCodeMutation } from "@/store/features/code/codeApi";
import { useGetByCodeTypeQuery } from "@/store/features/code-type/codeTypeApi";
import { toast } from "sonner";
import { handleValidationError } from "@/utils/handleValidationError";

interface UomCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function UomCreationModal({
  isOpen,
  onClose,
  onSuccess,
}: UomCreationModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addCode] = useAddCodeMutation();
  const { data: uomCodeType, isLoading: isLoadingCodeType } = useGetByCodeTypeQuery({
    codeType: "UOM"
  });

  const form = useForm<UomFormValues>({
    resolver: zodResolver(uomSchema),
    defaultValues: {
      Code: "",
      Value: "",
      Description: "",
      Status: "ACT",
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        Code: "",
        Value: "",
        Description: "",
        Status: "ACT",
      });
    }
  }, [isOpen, form]);

  const handleSubmit = async (values: UomFormValues) => {
    try {
      setIsSubmitting(true);

      if (isLoadingCodeType) {
        toast.error("Đang tải thông tin loại mã, vui lòng thử lại sau");
        return;
      }

      const codeData = {
        Code: values.Code,
        CodeTypeId: uomCodeType?.Id || "1000002576",
        Value: values.Value,
        Description: values.Description || values.Value,
        CanDelete: true,
        CanEdit: true,
        DisplayAs: values.Value,
        PId: null,
        ValueType: "string",
        Sequence: null,
        Status: values.Status || "ACT",
      };

      await addCode({ body: codeData }).unwrap();
      toast.success("Thêm đơn vị thành công");

      onSuccess?.();
      onClose();
    } catch (error: any) {
      if (error?.data?.errors && Object.keys(error.data.errors).length > 0) {
        handleValidationError(error.data.errors, {
          showToast: true,
          setError: (field: string, error: { type: "manual"; message: string }) => {
            form.setError(field as any, error);
          },
        });
      } 
      else if (error?.message) {
        toast.error(error.message);
      }
      else if (error?.data?.message) {
        toast.error(error.data.message);
      } 
      else {
        toast.error("Có lỗi xảy ra khi thêm đơn vị");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title="THÊM MỚI ĐƠN VỊ HÀNG HOÁ"
      description="Điền thông tin mới cho đơn vị hàng hoá"
      showFooter={false}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="Code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Mã đơn vị <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input maxLength={100} placeholder="Nhập mã đơn vị" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="Value"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Tên đơn vị <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input maxLength={255} placeholder="Nhập tên đơn vị" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />


          <FormField
            control={form.control}
            name="Description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mô tả</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Nhập mô tả đơn vị"
                    className="min-h-[80px]"
                    maxLength={255}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting || isLoadingCodeType}>
              {isSubmitting ? "Đang lưu" : "Lưu"}
            </Button>
          </div>
        </form>
      </Form>
    </FormModal>
  );
}
