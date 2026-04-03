"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useState } from "react";
import { useUpdateUserPasswordMutation } from "@/store/features/user/userApi";
import { toast } from "sonner";
import { PasswordInputWithToggle } from "@/components/ui/password-input";
import { passwordSchema } from "@/utils/validation";
import PasswordTooltip from "@/components/ui/password-tooltip";

interface ProfilePasswordFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

type PasswordFormValues = z.infer<typeof passwordSchema>;

function getErrorMessage(error: any) {
  const code = error?.data?.code;
  const message = error?.data?.message;
  if (code === "RATE_LIMIT_EXCEEDED") {
    return "Bạn thao tác quá nhanh, vui lòng thử lại sau.";
  }
  return message || "Đổi mật khẩu thất bại!";
}

export function ProfilePasswordForm({
  onSuccess,
  onCancel,
}: ProfilePasswordFormProps) {
  const [updateUserPassword, { isLoading }] = useUpdateUserPasswordMutation();

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const onSubmit = async (data: PasswordFormValues) => {
    try {
      const res = await updateUserPassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }).unwrap();
      if (res?.succeeded) {
        toast.success("Đổi mật khẩu thành công!");
        if (onSuccess) onSuccess();
        form.reset();
      } else {
        toast.error(getErrorMessage({ data: res }));
      }
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="currentPassword"
          render={({ field }) => (
            <FormItem className=" flex flex-col">
              <FormLabel>
                Mật khẩu hiện tại <span className="text-red-600">*</span>
              </FormLabel>
              <FormControl>
                <PasswordInputWithToggle
                  show={showCurrent}
                  setShow={setShowCurrent}
                  placeholder="Nhập mật khẩu hiện tại..."
                  autoComplete="current-password"
                  maxLength={128}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="newPassword"
          render={({ field }) => (
            <FormItem className=" flex flex-col">
              <FormLabel className="flex items-center gap-1">
                Mật khẩu mới <span className="text-red-600">*</span>
                <PasswordTooltip />
              </FormLabel>
              <FormControl>
                <PasswordInputWithToggle
                  show={showNew}
                  setShow={setShowNew}
                  placeholder="Nhập mật khẩu mới..."
                  autoComplete="new-password"
                  maxLength={128}
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    form.trigger("newPassword");
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem className=" flex flex-col">
              <FormLabel>
                Xác nhận mật khẩu mới <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <PasswordInputWithToggle
                  show={showConfirm}
                  setShow={setShowConfirm}
                  placeholder="Xác nhận mật khẩu mới..."
                  autoComplete="new-password"
                  maxLength={128}
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    form.trigger("confirmPassword");
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end space-x-3 pt-3">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Hủy
          </Button>

          <Button type="submit" variant="default" disabled={isLoading}>
            {isLoading ? "Đang cập nhật..." : "Cập nhật"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
