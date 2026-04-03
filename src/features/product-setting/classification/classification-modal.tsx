"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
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
import { CodeBody } from "@/types/code";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const classificationFormSchema = z.object({
  Code: z.string().min(1, "Mã phân loại là bắt buộc"),
  Value: z.string().min(1, "Tên phân loại là bắt buộc"),
  Description: z.string().optional(),
  Sequence: z.number().optional(),
  Status: z.enum(["ACT", "INA"]).default("ACT"),
});

type ClassificationFormValues = z.infer<typeof classificationFormSchema>;

interface ClassificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  classification?: CodeBody;
  mode: "add" | "edit";
  onSubmit: (values: ClassificationFormValues) => Promise<void>;
}

export function ClassificationModal({
  isOpen,
  onClose,
  classification,
  mode,
  onSubmit,
}: ClassificationModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ClassificationFormValues>({
    resolver: zodResolver(classificationFormSchema),
    defaultValues: {
      Code: "",
      Value: "",
      Description: "",
      Status: "ACT",
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (mode === "edit" && classification) {
        form.reset({
          Code: classification.Code || "",
          Value: classification.Value || "",
          Description: classification.Description || "",
          Status: (classification.Status as "ACT" | "INA") || "ACT",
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
  }, [isOpen, mode, classification, form]);

  const handleSubmit = async (values: ClassificationFormValues) => {
    try {
      setIsSubmitting(true);
      const submitData = {
        ...values,
        Description: values.Description || values.Value,
      };

      await onSubmit(submitData);
      onClose();
    } catch (error) {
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
          ? "THÊM MỚI PHÂN LOẠI SẢN PHẨM"
          : "CHỈNH SỬA PHÂN LOẠI SẢN PHẨM"
      }
      description="Điền thông tin mới cho phân loại sản phẩm"
      onSubmit={form.handleSubmit(handleSubmit)}
      isSubmitting={isSubmitting}
      submitLabel="Lưu"
      submittingLabel="Đang lưu"
      cancelLabel="Hủy"
    >
      <Form {...form}>
        <form className="space-y-4">
          <FormField
            control={form.control}
            name="Code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Mã phân loại <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Nhập mã phân loại" {...field} />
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
                  Tên phân loại <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Nhập tên phân loại" {...field} />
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
                    placeholder="Nhập mô tả phân loại"
                    className="min-h-[80px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </FormModal>
  );
}
