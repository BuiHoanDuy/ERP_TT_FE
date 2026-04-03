"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef } from "react";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/ui/form-modal";
import { User } from "@/types/user";
import { userSchema, UserFormValues } from "./schema";
import { PhoneInput } from "@/components/ui/phone-input";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAvailableStatusOptions } from "./user-tables/options";

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: UserFormValues) => void;
  initialData?: User;
  title: string;
  apiError?: any;
  isLoading?: boolean;
  isUpdate?: boolean;
}

export function UserFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
  apiError,
  isLoading = false,
  isUpdate = false,
}: UserFormModalProps) {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      userName: "",
      displayName: "",
      email: "",
      phone: "",
      status: "",
    },
  });

  const prevApiErrorRef = useRef<any>(null);

  useEffect(() => {
    if (!apiError?.data) return;

    if (prevApiErrorRef.current !== apiError) {
      const isError =
        apiError?.data?.succeeded === false || apiError?.status >= 400;

      if (isError) {
        const message =
          apiError.data?.message ||
          (typeof apiError.data === "string" ? apiError.data : "Đã xảy ra lỗi");

        toast.error(message);
      }
      prevApiErrorRef.current = apiError;
    }
  }, [apiError]);

  // Reset form khi modal được mở
  useEffect(() => {
    if (!isOpen) return;

    prevApiErrorRef.current = null;

    if (initialData) {
      form.reset({
        userName: initialData.userName || "",
        displayName: initialData.displayName || "",
        email: initialData.email || "",
        phone: initialData.phone || "",
        status: initialData.status || "",
      });
    } else {
      form.reset();
    }
  }, [isOpen, initialData, form]);

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const currentStatus = form.watch("status");
  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      description="Vui lòng điền thông tin người dùng"
      showFooter={false}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="userName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Tên đăng nhập <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Nhập tên đăng nhập"
                    maxLength={100}
                    readOnly={isUpdate}
                    className={isUpdate ? "bg-gray-100 cursor-not-allowed" : ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="displayName"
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
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Email <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Nhập email" maxLength={255} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Số điện thoại <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <PhoneInput
                    {...field}
                    international
                    defaultCountry="VN"
                    placeholder="Nhập số điện thoại"
                    maxLength={20}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {isUpdate && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Trạng thái <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || ""}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn trạng thái" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableStatusOptions(currentStatus!).map(
                          (option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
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
