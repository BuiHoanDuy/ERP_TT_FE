"use client";

import React, { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Switch } from "@/components/ui/switch";
import { FormModal } from "@/components/ui/form-modal";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "../ui/input";
import { toast } from "sonner";
import {
  useCreateRoleMutation,
  useUpdateRoleMutation,
} from "@/store/features/roles/roleApi";
import { z } from "zod";
import type { Role } from "@/types/role";

const roleSchema = z.object({
  name: z
    .string()
    .min(1, "Tên vai trò là bắt buộc")
    .max(100, "Tên vai trò không được vượt quá 100 ký tự"),
  description: z
    .string()
    .min(1, "Mô tả vai trò là bắt buộc")
    .max(500, "Mô tả vai trò không được vượt quá 500 ký tự")
    .optional(),
  isSystemRole: z.boolean().optional(),
});

type RoleFormValues = z.infer<typeof roleSchema>;

interface RoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Role;
}

export const RoleFormModal: React.FC<RoleFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}) => {
  const [createRole] = useCreateRoleMutation();
  const [updateRole] = useUpdateRoleMutation();

  const isEditMode = Boolean(initialData);

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      isSystemRole: initialData?.isSystemRole || false,
    },
  });

  const { handleSubmit, reset, setValue } = form;

  useEffect(() => {
    if (initialData) {
      setValue("name", initialData.name);
      setValue("description", initialData.description);
      setValue("isSystemRole", initialData.isSystemRole ?? false);
    }
  }, [initialData, setValue]);

  const onSubmit = async (values: RoleFormValues) => {
    try {
      const payload = isEditMode
        ? await updateRole({ id: initialData!.id, data: values }).unwrap()
        : await createRole(values).unwrap();

      if (!payload.succeeded) {
        toast.error(payload.message || "Thao tác thất bại");
        payload.errors?.forEach((err: any) =>
          toast.error(err.message || JSON.stringify(err))
        );
        return;
      }

      toast.success(
        isEditMode ? "Cập nhật vai trò thành công" : "Tạo vai trò thành công"
      );
      reset();
      onSuccess();
      onClose();
    } catch (err: any) {
      const base = err.data as any;
      toast.error(base?.message || err.error || "Thao tác thất bại");
      if (Array.isArray(base?.errors)) {
        base.errors.forEach((e: any) =>
          toast.error(e.message || JSON.stringify(e))
        );
      }
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Cập nhật vai trò" : "Tạo vai trò"}
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormProvider {...form}>
        <Form {...form}>
          <form className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Tên vai trò <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập tên vai trò"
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
                  <FormLabel>
                    Mô tả <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Mô tả vai trò"
                      {...field}
                      maxLength={500}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isSystemRole"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3 pt-2">
                  <FormLabel>Vai trò hệ thống</FormLabel>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </FormProvider>
    </FormModal>
  );
};
