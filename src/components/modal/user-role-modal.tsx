"use client";

import React, { useCallback, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FormModal } from "@/components/ui/form-modal";
import { useForm, FormProvider } from "react-hook-form";
import {
  RoleFormValues,
  roleFormSchema,
} from "@/features/system/user-management/users/components/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import dayjs from "dayjs";
import { useGetAvailableRolesQuery } from "@/store/features/userRole/userRoleApi";
import {
  useAssignRoleMutation,
  useLazyGetUserRoleQuery,
} from "@/store/features/user/userApi";
import { User } from "@/types/user";
import { DatePicker } from "../ui/date-picker";

interface UserRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: User | null;
  onRoleUpdated: () => void;
}

const defaultDate = dayjs()
  .add(1, "year")
  .hour(23)
  .minute(59)
  .second(59)
  .millisecond(0)
  .toISOString();

export const UserRoleModal: React.FC<UserRoleModalProps> = ({
  isOpen,
  onClose,
  user,
  onRoleUpdated,
}) => {
  const { data: availableRoles = [] } = useGetAvailableRolesQuery();
  const [getUserRole] = useLazyGetUserRoleQuery();
  const [assignRole] = useAssignRoleMutation();

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      userId: user?.id,
      roleId: "",
      isUnlimited: false,
      expiresAt: defaultDate,
    },
  });

  const { handleSubmit, reset, setValue, watch } = form;

  const isUnlimited = watch("isUnlimited");

  const getData = useCallback(async () => {
    if (!user) return;
    const existingRole = await getUserRole(user.id).unwrap();
    if (existingRole) {
      const isUnlimitedFlag = existingRole.expiresAt == null;

      reset({
        userId: user.id,
        roleId: existingRole.id,
        isUnlimited: isUnlimitedFlag,
        expiresAt: isUnlimitedFlag
          ? null
          : dayjs(existingRole.expiresAt).toISOString(),
      });
    }
  }, [user, getUserRole, reset]);

  useEffect(() => {
    if (isOpen && user) {
      reset({
        userId: user.id,
        roleId: "",
        isUnlimited: false,
        expiresAt: defaultDate,
      });
      getData();
    }
  }, [isOpen, user?.id, getData]);

  useEffect(() => {
    if (isOpen) {
      getData();
    }
  }, [isOpen, getData]);

  const onSubmit = async (values: RoleFormValues) => {
    try {
      let formattedExpiresAt = values.expiresAt;

      if (formattedExpiresAt && !values.isUnlimited) {
        formattedExpiresAt = dayjs(formattedExpiresAt)
          .hour(23)
          .minute(59)
          .second(59)
          .millisecond(0)
          .toISOString();
      }

      const result = await assignRole({
        userId: values.userId,
        roleId: values.roleId,
        expiresAt: values.expiresAt,
      }).unwrap();

      if (result.succeeded) {
        toast.success("Gán vai trò thành công");
        reset();
        onRoleUpdated();
        onClose();
      } else {
        toast.error(result.message || "Có lỗi xảy ra");
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Không thể gán vai trò");
    }
  };

  return (
    <FormModal
      className="line-clamp-2 break-words text-base"
      isOpen={isOpen}
      onClose={onClose}
      title={`Gán vai trò cho nhân viên "${user?.displayName}"`}
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormProvider {...form}>
        <Form {...form}>
          <form className="space-y-4">
            <FormField
              control={form.control}
              name="roleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Vai trò <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full h-10">
                        <SelectValue placeholder="Chọn vai trò" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableRoles.map((role: any) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expiresAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ngày hết hạn</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value ? dayjs(field.value).toDate() : null}
                      onChange={(date) => {
                        if (date) {
                          const endOfDay = dayjs(date)
                            .hour(23)
                            .minute(59)
                            .second(59)
                            .millisecond(0);
                          setValue("expiresAt", endOfDay.toISOString());
                        } else {
                          setValue("expiresAt", null);
                        }
                      }}
                      placeholder="Chọn ngày hết hạn"
                      disabled={isUnlimited}
                      className="w-full"
                      disableDate={(date) =>
                        dayjs(date).isBefore(dayjs(), "day")
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isUnlimited"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3 pt-2">
                  <FormLabel>Vai trò không thời hạn</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(val) => {
                        field.onChange(val);
                        if (val) {
                          setValue("expiresAt", null);
                        } else {
                          setValue("expiresAt", defaultDate);
                        }
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </form>
        </Form>
      </FormProvider>
    </FormModal>
  );
};
