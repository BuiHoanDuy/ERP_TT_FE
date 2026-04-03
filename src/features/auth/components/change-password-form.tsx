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
import { useState } from "react";
import PasswordTooltip from "@/components/ui/password-tooltip";
import { PasswordInputWithToggle } from "@/components/ui/password-input";
import {
  ChangePasswordFormValues,
  resetPasswordSchema,
} from "../validations/schema";

interface ChangePasswordFormProps {
  onUpdatePassword: (password: string) => void;
  isLoading?: boolean;
}

export function ChangePasswordForm({
  onUpdatePassword,
  isLoading = false,
}: ChangePasswordFormProps) {
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const onSubmit = (data: ChangePasswordFormValues) => {
    onUpdatePassword(data.password);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="space-y-2">
              <FormLabel className="mb-2">
                <div className="flex items-center gap-1 mb-3">
                  Mật khẩu <span className="text-red-600">*</span>
                  <PasswordTooltip />
                </div>
              </FormLabel>
              <FormControl>
                <PasswordInputWithToggle
                  show={showNew}
                  setShow={setShowNew}
                  placeholder="Nhập mật khẩu..."
                  autoComplete="new-password"
                  {...field}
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
            <FormItem>
              <FormLabel>
                <div className="flex items-center gap-1 mb-3">
                  Xác nhận mật khẩu <span className="text-red-600">*</span>
                </div>
              </FormLabel>
              <FormControl>
                <PasswordInputWithToggle
                  show={showConfirm}
                  setShow={setShowConfirm}
                  placeholder="Xác nhận mật khẩu..."
                  autoComplete="new-password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full"
          cursor={!isLoading}
        >
          {isLoading ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </Button>
      </form>
    </Form>
  );
}
