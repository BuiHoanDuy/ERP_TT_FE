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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CodeBody } from "@/types/code";
import { uomSchema, UomFormValues } from "@/utils/validation";

interface UomModalProps {
  isOpen: boolean;
  onClose: () => void;
  uom?: CodeBody;
  mode: "add" | "edit";
  onSubmit: (values: UomFormValues) => Promise<void>;
}

export function UomModal({
  isOpen,
  onClose,
  uom,
  mode,
  onSubmit,
}: UomModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      if (mode === "edit" && uom) {
        form.reset({
          Code: uom.Code || "",
          Value: uom.Value || "",
          Description: uom.Description || "",
          Status: (uom as any)?.Status || "ACT",
        });
      } else {
        form.reset({
          Code: "",
          Value: "",
          Description: "",
          Status: "ACT",
        });
      }
    }
  }, [isOpen, mode, uom, form]);

  const handleSubmit = async (values: UomFormValues) => {
    try {
      setIsSubmitting(true);
      const submitData = {
        ...values,
        Description: values.Description || values.Value,
      };

      await onSubmit(submitData);
      onClose();
    } catch (error) {
      // Error handling is done in the parent component
      // Don't close modal on error - keep form open
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        mode === "add"
          ? "THÊM MỚI ĐƠN VỊ HÀNG HOÁ"
          : "CHỈNH SỬA ĐƠN VỊ HÀNG HOÁ"
      }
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
                  <Input placeholder="Nhập mã đơn vị" {...field} />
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
                  <Input placeholder="Nhập tên đơn vị" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {mode === "edit" && (
            <FormField
              control={form.control}
              name="Status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Trạng thái</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Chọn trạng thái" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACT">Đang hoạt động</SelectItem>
                        <SelectItem value="INA">Ngưng hoạt động</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Đang lưu" : "Lưu"}
            </Button>
          </div>
        </form>
      </Form>
    </FormModal>
  );
}
