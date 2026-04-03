"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";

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
import { Role } from "@/types/role";
import { RoleSchema, RoleFormValues } from "./schema";

interface RoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RoleFormValues) => void;
  initialData?: Role | null;
  title: string;
}

export function RoleFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
}: RoleFormModalProps) {
  const form = useForm<RoleFormValues>({
    resolver: zodResolver(RoleSchema),
    defaultValues: {
      roleName: "",
      description: "",
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (initialData) {
      form.reset({
        roleName: initialData.name || "",
        description: initialData.description || "",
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
      description="Vui lòng điền thông tin vai trò"
      showFooter={false}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="roleName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên vai trò</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Nhập tên vai trò"
                    maxLength={100}
                    type="text"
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
                  <Input
                    {...field}
                    placeholder="Nhập mô tả"
                    maxLength={500}
                    type="text"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              onClick={handleClose}
            >
              Hủy
            </Button>
            <Button type="submit" className="cursor-pointer">
              Lưu
            </Button>
          </div>
        </form>
      </Form>
    </FormModal>
  );
}
