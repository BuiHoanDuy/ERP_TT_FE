"use client";

import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/ui/form-modal";
import { CustomerGroup } from "@/types/customer";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

import { customerGroupSchema } from "@/utils/validation";

export type CustomerGroupFormValues = z.infer<typeof customerGroupSchema>;

export function CustomerGroupFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
  apiError,
  isLoading = false,
  isUpdate = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CustomerGroupFormValues) => void;
  initialData?: CustomerGroup;
  title: string;
  apiError?: any;
  isLoading?: boolean;
  isUpdate?: boolean;
}) {
  const form = useForm<CustomerGroupFormValues>({
    resolver: zodResolver(customerGroupSchema),
    defaultValues: {
      code: "",
      displayAs: "",
      description: "",
      sequence: undefined as any,
    },
  });

  const prevApiErrorRef = useRef<any>(null);

  useEffect(() => {
    if (!apiError?.data) return;
    if (prevApiErrorRef.current !== apiError) {
      const isError =
        apiError?.data?.succeeded === false || apiError?.status >= 400;
      if (isError) {
      }
      prevApiErrorRef.current = apiError;
    }
  }, [apiError]);

  useEffect(() => {
    if (!isOpen) return;
    prevApiErrorRef.current = null;
    if (initialData) {
      form.reset({
        code: initialData.code,
        displayAs: initialData.displayAs,
        description: initialData.description || "",
        sequence: initialData.sequence,
      });
    } else {
      form.reset();
    }
  }, [isOpen, initialData, form]);

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      description="Vui lòng điền thông tin nhóm khách hàng"
      showFooter={false}
      className="max-w-xl"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <span>
                      Mã nhóm <span className="text-red-500">*</span>
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={6}
                        className="max-w-[300px] break-words bg-blue-100 text-gray-800"
                      >
                        Mã chỉ được chứa các ký tự A–Z, 0–9, dấu “-”, “_” hoặc
                        “~”. Không được nhập dấu tiếng Việt, khoảng trắng hoặc
                        ký tự đặc biệt khác.
                      </TooltipContent>
                    </Tooltip>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập mã nhóm"
                      maxLength={100}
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
                    Tên hiển thị <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập tên hiển thị"
                      maxLength={200}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="sequence"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Thứ tự hiển thị</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      placeholder="Nhập thứ tự hiển thị"
                      min="1"
                      step="1"
                      value={(field.value as any) ?? ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "") {
                          field.onChange(undefined as any);
                          return;
                        }
                        const numValue = Number(value);
                        if (Number.isInteger(numValue) && numValue > 0) {
                          field.onChange(numValue as any);
                        }
                      }}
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
                      {...field}
                      placeholder="Nhập mô tả (nếu có)"
                      maxLength={300}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? isUpdate
                  ? "Đang cập nhật..."
                  : "Đang tạo..."
                : isUpdate
                  ? "Cập nhật"
                  : "Lưu"}
            </Button>
          </div>
        </form>
      </Form>
    </FormModal>
  );
}
