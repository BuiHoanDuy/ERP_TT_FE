"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormModal } from "@/components/ui/form-modal";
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
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Save, X, Info } from "lucide-react";
import dayjs from "dayjs";
import { discountFormSchema, DiscountFormValues } from "@/utils/validation";
import { ProductCombobox } from "./product-combobox";
import { useGetDiscountTypeQuery } from "@/store/features/code/codeApi";
import { DiscountData } from "@/types/discount";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type DiscountFormInputValues = Omit<
  DiscountFormValues,
  "minimumQuantity" | "validTo"
> & {
  minimumQuantity: string;
  validTo?: Date | null;
};

interface UpdateDiscountFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: DiscountFormValues) => void;
  discountData: DiscountData;
  title?: string;
  isLoading?: boolean;
}

export function UpdateDiscountForm({
  isOpen,
  onClose,
  onSubmit,
  discountData,
  title = "Cập nhật chiết khấu",
  isLoading = false,
}: UpdateDiscountFormProps) {
  const { data: discountTypeData } = useGetDiscountTypeQuery();

  const discountTypeOptions =
    discountTypeData?.data?.map((item) => ({
      value: item.Code,
      label: item.Description,
    })) || [];

  const form = useForm<DiscountFormInputValues>({
    resolver: zodResolver(discountFormSchema),
    mode: "onSubmit",
    defaultValues: {
      name: discountData?.name || "",
      description: discountData?.description || "",
      discountValue: discountData?.discountValue?.toString() || "",
      validFrom: discountData?.validFrom
        ? new Date(discountData.validFrom)
        : undefined,
      validTo: discountData?.validTo
        ? new Date(discountData.validTo)
        : undefined,
      applyTo: discountData?.product?.id || "",
      discountType: discountData?.discountType?.code || "",
      minimumQuantity: discountData?.minQuantity?.toString() || "",
      note: discountData?.note || "",
    },
  });

  const { handleSubmit, reset, formState, watch } = form;
  const selectedDiscountType = watch("discountType");

  const { isDirty, isValid } = formState;

  useEffect(() => {
    if (isOpen && discountData) {
      reset({
        name: discountData.name || "",
        description: discountData.description || "",
        discountValue: discountData.discountValue?.toString() || "",
        validFrom: discountData.validFrom
          ? new Date(discountData.validFrom)
          : undefined,
        validTo: discountData.validTo
          ? new Date(discountData.validTo)
          : undefined,
        applyTo: discountData.product?.id || "",
        discountType: discountData.discountType?.code || "",
        minimumQuantity: discountData.minQuantity?.toString() || "",
        note: discountData.note || "",
      });
    }
  }, [isOpen, discountData, reset]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFormSubmit = (data: DiscountFormInputValues) => {
    const transformedData: any = {
      ...data,
      minimumQuantity: Number(data.minimumQuantity),
    };

    if (
      data.validTo &&
      data.validTo instanceof Date &&
      !isNaN(data.validTo.getTime())
    ) {
      transformedData.validTo = data.validTo;
    } else {
      transformedData.validTo = null;
    }

    onSubmit(transformedData as DiscountFormValues);
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      description="Cập nhật thông tin chiết khấu"
      showFooter={false}
      className="max-w-4xl"
    >
      <Form {...form}>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>
                      Tên chiết khấu <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập tên chương trình"
                        {...field}
                        maxLength={200}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="applyTo"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>
                      Áp dụng cho <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <ProductCombobox
                        value={field.value}
                        onValueChange={(value) => {
                          field.onChange(value);
                        }}
                        placeholder="Chọn sản phẩm áp dụng chiết khấu"
                        searchPlaceholder="Tìm kiếm sản phẩm..."
                        emptyText="Không tìm thấy sản phẩm phù hợp"
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Mô tả */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>
                      Mô tả <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Nhập mô tả chiết khấu"
                        className="min-h-[80px] w-full"
                        maxLength={500}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Ghi chú */}
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Ghi chú</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Nhập ghi chú"
                        className="min-h-[80px] w-full"
                        maxLength={500}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              {/* Loại chiết khấu */}
              <FormField
                control={form.control}
                name="discountType"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>
                      Loại chiết khấu <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn loại" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {discountTypeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Giá trị chiết khấu */}
              <FormField
                control={form.control}
                name="discountValue"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="flex items-center gap-2">
                      Giá trị chiết khấu <span className="text-red-500">*</span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                          </TooltipTrigger>
                          <TooltipContent
                            side="right"
                            sideOffset={6}
                            className="max-w-xs bg-blue-100 text-gray-800 shadow-md"
                          >
                            <p>
                              • <strong>Phần trăm:</strong> Nhập giá trị từ 0 -
                              50%
                              <br />• <strong>Tiền mặt:</strong> Nhập số tiền
                              &gt; 0 và không vượt quá 50% giá bán
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min={
                          selectedDiscountType === "PERCENTAGE" ? "0" : "0.01"
                        }
                        max={
                          selectedDiscountType === "PERCENTAGE"
                            ? "50"
                            : undefined
                        }
                        placeholder={
                          selectedDiscountType === "PERCENTAGE"
                            ? "Nhập % (0-50)"
                            : "Nhập số tiền (> 0)"
                        }
                        {...field}
                        className="w-full"
                        onChange={(e) => {
                          const value = e.target.value;
                          const numValue = parseFloat(value);

                          if (selectedDiscountType === "PERCENTAGE") {
                            if (
                              value === "" ||
                              (numValue >= 0 && numValue <= 50)
                            ) {
                              field.onChange(value);
                            }
                          } else if (selectedDiscountType === "FIXED_AMOUNT") {
                            if (value === "" || numValue > 0) {
                              field.onChange(value);
                            }
                          } else {
                            field.onChange(value);
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Số lượng tối thiểu áp dụng */}
              <FormField
                control={form.control}
                name="minimumQuantity"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>
                      Số lượng tối thiểu áp dụng{" "}
                      <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Số lượng tối thiểu"
                        min="1"
                        {...field}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="validFrom"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>
                      Thời gian bắt đầu <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        value={field.value}
                        onChange={(date) => {
                          field.onChange(date);
                        }}
                        placeholder="dd/mm/yyyy"
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="validTo"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Thời gian kết thúc</FormLabel>
                    <FormControl>
                      <DatePicker
                        value={field.value}
                        onChange={(date) => {
                          if (
                            date &&
                            date instanceof Date &&
                            !isNaN(date.getTime())
                          ) {
                            field.onChange(date);
                          } else {
                            field.onChange(undefined);
                          }
                        }}
                        placeholder="dd/mm/yyyy"
                        disableDate={(date) => {
                          const validFrom = form.getValues("validFrom");
                          return validFrom
                            ? dayjs(date).isBefore(validFrom, "day")
                            : false;
                        }}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <X className="h-4 w-4" />
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !isDirty || !isValid}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <Save className="h-4 w-4" />
              {isLoading ? "Đang cập nhật..." : "Cập nhật"}
            </Button>
          </div>
        </form>
      </Form>
    </FormModal>
  );
}
