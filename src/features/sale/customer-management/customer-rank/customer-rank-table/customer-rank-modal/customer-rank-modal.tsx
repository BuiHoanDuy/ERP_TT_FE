"use client";

import React, { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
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
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddCustomerRankMutation,
  useUpdateCustomerRankMutation,
  useGetCustomerRankQuery,
} from "@/store/features/customer/customerApi";
import { CustomerRank } from "@/types/customer";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import { customerRankSchema } from "@/utils";
// removed Select import as valueType field is hidden

type CustomerRankFormValues = z.infer<typeof customerRankSchema>;

interface RoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: CustomerRank;
  existing?: CustomerRank[];
}

export const CustomerRankFormModal: React.FC<RoleFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialData,
  existing = [],
}) => {
  const isEditMode = Boolean(initialData);

  const [addCustomerRank] = useAddCustomerRankMutation();
  const [updateCustomerRank] = useUpdateCustomerRankMutation();
  const { data: rankList } = useGetCustomerRankQuery({
    pageNum: 1,
    pageSize: 1000,
  } as any);

  const form = useForm<CustomerRankFormValues>({
    resolver: zodResolver(customerRankSchema),
    defaultValues: {
      code: initialData?.Code || "",
      displayAs: initialData?.Title || "",
      description: initialData?.Description || "",
      valueType: "int",
      value: (initialData as any)?.Value || "0",
    },
  });
  const { handleSubmit, reset } = form;

  useEffect(() => {
    if (isOpen) {
      reset({
        code: initialData?.Code || "",
        displayAs: initialData?.Title || "",
        description: initialData?.Description || "",
        valueType: "int",
        value: (initialData as any)?.Value || "0",
      });
    }
  }, [isOpen, initialData, reset]);

  const onSubmit = async (data: CustomerRankFormValues) => {
    // Build source list: prefer provided existing, fallback to fetched
    const source: CustomerRank[] = (
      existing && existing.length
        ? existing
        : (((rankList as any)?.data ?? []) as any[])
    ) as CustomerRank[];

    const normalizedCodeUpper = (data.code || "").trim().toUpperCase();
    const normalizedNameLower = (data.displayAs || "").trim().toLowerCase();

    // Disallow same code and name within form
    if (normalizedCodeUpper === (data.displayAs || "").trim().toUpperCase()) {
      form.setError("displayAs", {
        type: "manual",
        message: "Tên hạng không được trùng với mã hạng",
      });
      return;
    }

    const isSameRecord = (r: CustomerRank) =>
      isEditMode ? r.Id === initialData?.Id : false;

    // Code must not duplicate any existing code or name
    const conflictCode = source.some((r) => {
      if (isSameRecord(r)) return false;
      const rCodeUpper = (r.Code || "").toUpperCase();
      const rNameLower = (r.Title || "").trim().toLowerCase();
      return (
        rCodeUpper === normalizedCodeUpper ||
        rNameLower === normalizedCodeUpper.toLowerCase()
      );
    });

    if (conflictCode) {
      form.setError("code", {
        type: "manual",
        message: "Mã hạng trùng với mã đã tồn tại",
      });
      return;
    }

    // Name must not duplicate any existing name or code
    const conflictName = source.some((r) => {
      if (isSameRecord(r)) return false;
      const rNameLower = (r.Title || "").trim().toLowerCase();
      const rCodeUpper = (r.Code || "").toUpperCase();
      return (
        rNameLower === normalizedNameLower ||
        rCodeUpper === normalizedNameLower.toUpperCase()
      );
    });

    if (conflictName) {
      form.setError("displayAs", {
        type: "manual",
        message: "Tên hạng trùng với tên/mã đã tồn tại",
      });
      return;
    }
    let response;
    try {
      if (isEditMode && initialData) {
        response = await updateCustomerRank({
          id: initialData?.Id,
          body: {
            code: data.code,
            displayAs: data.displayAs,
            description: data.description ?? "",
            sequence: data.sequence ? Number(data.sequence) : undefined,
            value: String((data as any).value ?? "0"),
            valueType: "INT",
          },
        }).unwrap();

        toast.success(response.message);
      } else {
        response = await addCustomerRank({
          body: {
            code: data.code,
            displayAs: data.displayAs,
            description: data.description ?? "",
            sequence: data.sequence ? Number(data.sequence) : undefined,
            value: String((data as any).value ?? "0"),
            valueType: "INT",
          },
        }).unwrap();
        toast.success(response.message);
      }
      onSuccess();
      reset();
      onClose();
    } catch (error: any) {
      toast.error(error.data.message);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      onSubmit={handleSubmit(onSubmit)}
      title={
        isEditMode ? "Cập nhật hạng khách hàng" : "Tạo mới hạng khách hàng"
      }
    >
      <FormProvider {...form}>
        <Form {...form}>
          <form className="space-y-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Mã hạng khách hàng <span className="text-red-500">*</span>{" "}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-gray-500 cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent
                          side="right"
                          align="start"
                          className="rounded bg-blue-100 text-gray-800 shadow-md"
                        >
                          <div className="w-35 h-45 flex items-center justify-center p-2">
                            <p className="text-center text-sm">
                              Mã danh mục phải bắt đầu bằng chữ cái, kết thúc
                              bằng chữ hoặc số. Chỉ được chứa chữ cái không dấu,
                              số, dấu gạch dưới (_), dấu chấm (.) và dấu gạch
                              ngang (-)
                            </p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </FormLabel>

                  <FormControl>
                    <Input
                      placeholder="Nhập mã hạng khách hàng"
                      {...field}
                      maxLength={100}
                      value={field.value?.toUpperCase() || ""}
                      onChange={(e) =>
                        field.onChange(e.target.value.toUpperCase())
                      }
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
                    Tên hạng khách hàng <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập tên hạng khách hàng"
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
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập mô tả hạng khách hàng"
                      className="w-full"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sequence"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Thứ tự</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      inputMode="numeric"
                      step={1}
                      placeholder="Nhập thứ tự"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {null}
            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Điểm</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      inputMode="numeric"
                      step={1}
                      placeholder="Nhập số nguyên"
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const sanitized = raw.replace(/[^\d-]/g, "");
                        field.onChange(sanitized);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </FormProvider>
    </FormModal>
  );
};
