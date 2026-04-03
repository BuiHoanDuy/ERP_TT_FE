"use client";

import { FormModal } from "@/components/ui/form-modal";
import { useForm } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useEffect, useMemo } from "react";
import {
  categoryFormModalSchema,
  CategoryFormModalValues,
} from "@/utils/validation";
import { FormCombobox } from "@/components/ui/combobox";
import { useGetCategoriesQuery } from "@/store/features/category/categoryApi";

export type CategoryFormValues = CategoryFormModalValues;

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  initialValues?: Partial<CategoryFormValues>;
  onSubmit: (values: CategoryFormValues) => void;
  isLoading?: boolean;
  lockParent?: boolean;
}

export function CategoryFormModal({
  isOpen,
  onClose,
  title,
  initialValues,
  onSubmit,
  isLoading,
  lockParent = false,
}: CategoryFormModalProps) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormModalSchema),
    defaultValues: {
      name: "",
      categoryCode: "",
      pid: "",
      description: "",
      note: "",
      status: undefined,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialValues) form.reset(initialValues);
    else form.reset();
  }, [isOpen, initialValues, form]);

  // Fetch category options for parent combobox (top-level hooks)
  const { data: categoriesData, isLoading: isLoadingCategories } =
    useGetCategoriesQuery({ pageNum: 1, pageSize: 1000, status: "ACT" });
  const parentOptions = useMemo(() => {
    const items = (categoriesData?.data || []).map((c: any) => ({
      value: c.id,
      label: `${c.name}${c.categoryCode ? ` (${c.categoryCode})` : ""}`,
    }));
    return [{ value: "", label: "Không có" }, ...items];
  }, [categoriesData]);

  // Watch for parent category changes to auto-fill categoryCode
  const selectedParentId = form.watch("pid");
  const selectedParent = useMemo(() => {
    if (!selectedParentId || !categoriesData?.data) return null;
    return categoriesData.data.find((c: any) => c.id === selectedParentId);
  }, [selectedParentId, categoriesData]);

  useEffect(() => {
    if (selectedParent?.categoryCode) {
      form.setValue("categoryCode", selectedParent.categoryCode + "-");
    } else if (!selectedParentId) {
      form.setValue("categoryCode", "");
    }
  }, [selectedParent, selectedParentId, form]);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={() => {
        form.reset();
        onClose();
      }}
      title={title}
      showFooter={false}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            name="categoryCode"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Mã ngành hàng <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    maxLength={50}
                    placeholder="Nhập mã ngành hàng (tự động nối chuỗi khi đổi ngành hàng cha)"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Tên ngành hàng <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    maxLength={255}
                    placeholder="Nhập tên ngành hàng"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="pid"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ngành hàng cha</FormLabel>
                <FormControl>
                  <FormCombobox
                    value={field.value || ""}
                    onChange={(val) => field.onChange(val)}
                    options={parentOptions}
                    placeholder={
                      isLoadingCategories
                        ? "Đang tải..."
                        : "Chọn ngành hàng cha"
                    }
                    searchPlaceholder="Tìm ngành hàng..."
                    disabled={lockParent}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="description"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mô tả</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    maxLength={500}
                    placeholder="Nhập mô tả"
                    rows={3}
                    className="resize-y"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="note"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ghi chú</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    maxLength={500}
                    placeholder="Nhập ghi chú"
                    rows={3}
                    className="resize-y"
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
              onClick={() => {
                form.reset();
                onClose();
              }}
              disabled={isLoading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isLoading}>
              Lưu
            </Button>
          </div>
        </form>
      </Form>
    </FormModal>
  );
}
