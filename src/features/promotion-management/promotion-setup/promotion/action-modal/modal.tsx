"use client";

import React, { useCallback, useEffect, useMemo } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { FormModal } from "@/components/ui/form-modal";
import { promotionSchema } from "@/utils/validation";
import { ModuleType } from "@/types/code";
import { Promotion } from "@/types/promotion";
import { BenefitType, PROMOTION_TYPES } from "@/constants/promotion";
import {
  useAddPromotionMutation,
  useUpdatePromotionMutation,
} from "@/store/features/promotion/promotionApi";
import dayjs from "dayjs";
import { SelectField } from "@/components/ui/select-field";
import { NumberInputField } from "@/components/ui/number-input-field";
import { TextareaField } from "@/components/ui/text-area-field";
import { DatePicker } from "@/components/ui/date-picker";

type PromotionFormValues = z.infer<typeof promotionSchema>;

interface PromotionModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  promotionTypes?: ModuleType;
  saleChannel?: ModuleType;
  benefitTypes?: ModuleType;
  promotion?: Promotion;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({
  isOpen,
  onClose,
  mode,
  promotionTypes,
  saleChannel,
  benefitTypes,
  promotion,
}) => {
  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(promotionSchema),
    defaultValues: {
      Name: "",
      Description: "",
      PromotionType: "",
      BenefitType: "",
      DateRange: {
        from: new Date(),
        to: dayjs(new Date()).add(2, "day").toDate(),
      },
      MaxUsage: 1,
      MaxUsagePerCustomer: 1,
      Note: "",
      BenefitValue: 0,
      SaleChannel: "",
      Conditions: "",
    },
  });

  const [addPromotion] = useAddPromotionMutation();
  const [updatePromotion] = useUpdatePromotionMutation();
  const benefitType = form.watch("BenefitType");
  const promotionType = form.watch("PromotionType");

  const disablePromotionType =
    mode === "edit" &&
    [PROMOTION_TYPES.BUYXGETY, PROMOTION_TYPES.DISCOUNT]
      .map((t) => t.toLocaleLowerCase())
      .includes(promotionType?.toLocaleLowerCase());

  const disableBenefitType = disablePromotionType;

  const disableBenefitValue =
    (mode === "edit" &&
      (promotionType?.toLocaleLowerCase() ===
        PROMOTION_TYPES.BUYXGETY.toLocaleLowerCase() ||
        benefitType?.toLocaleLowerCase() ===
          BenefitType.GIFT.toLocaleLowerCase())) ||
    benefitType?.toLocaleLowerCase() === BenefitType.GIFT.toLocaleLowerCase();

  const filteredBenefitTypes = useMemo(() => {
    if (!benefitTypes?.data) return [];

    const pt = promotionType?.toLocaleLowerCase();

    if (pt === PROMOTION_TYPES.BUYXGETY.toLocaleLowerCase()) {
      return benefitTypes.data.filter(
        (b) =>
          b.Code.toLocaleLowerCase() === BenefitType.GIFT.toLocaleLowerCase()
      );
    }

    if (pt === PROMOTION_TYPES.DISCOUNT.toLocaleLowerCase()) {
      return benefitTypes.data.filter(
        (b) =>
          b.Code.toLocaleLowerCase() ===
            BenefitType.DISCOUNT_PERCENT.toLocaleLowerCase() ||
          b.Code.toLocaleLowerCase() ===
            BenefitType.FIXED_PRICE.toLocaleLowerCase()
      );
    }

    return benefitTypes.data;
  }, [promotionType, benefitTypes]);

  useEffect(() => {
    if (
      promotionType &&
      !filteredBenefitTypes.some((b) => b.Code === benefitType)
    ) {
      form.setValue("BenefitType", "");
    }
  }, [promotionType, filteredBenefitTypes, benefitType, form]);

  useEffect(() => {
    if (benefitType === BenefitType.GIFT) {
      form.setValue("BenefitValue", 1);
    }
  }, [benefitType, form]);

  const resetFormData = useCallback(() => {
    if (mode === "edit" && promotion) {
      form.reset({
        Name: promotion.Name || "",
        Description: promotion.Description || "",
        PromotionType: promotion.PromotionType || "",
        BenefitType: promotion.BenefitType || "",
        DateRange: {
          from: promotion.ValidFrom ? new Date(promotion.ValidFrom) : undefined,
          to: promotion.ValidTo ? new Date(promotion.ValidTo) : null,
        },
        MaxUsage: promotion.MaxUsage || 1,
        MaxUsagePerCustomer: promotion.MaxUsagePerCustomer || 1,
        Note: promotion.Note || "",
        BenefitValue: Number(promotion.BenefitValue) || 0,
        SaleChannel: promotion.SaleChannel || "",
        Conditions: promotion.Conditions || "",
      });
    } else {
      form.reset({
        Name: "",
        Description: "",
        PromotionType: "",
        BenefitType: "",
        DateRange: {
          from: new Date(),
          to: null,
        },
        MaxUsage: 1,
        MaxUsagePerCustomer: 1,
        Note: "",
        BenefitValue: 1,
        SaleChannel: "",
        Conditions: "",
      });
    }
  }, [mode, promotion, form]);

  const handleSubmit = async (values: PromotionFormValues) => {
    const payload = {
      ...values,
      ValidFrom: values.DateRange?.from
        ? dayjs(values.DateRange.from).format("YYYY-MM-DD")
        : undefined,
      ValidTo: values.DateRange?.to
        ? dayjs(values.DateRange.to).format("YYYY-MM-DD")
        : undefined,
    };

    try {
      let result;

      if (mode === "add") {
        result = await addPromotion({ body: payload }).unwrap();
      } else {
        if (!promotion?.Id) {
          toast.error("Thiếu Id khuyến mãi để cập nhật!");
          return;
        }
        result = await updatePromotion({
          id: promotion.Id,
          body: payload,
        }).unwrap();
      }

      if (!result?.succeeded) {
        toast.error(result?.message || "Xảy ra lỗi, vui lòng thử lại!");
        return;
      }

      toast.success(result.message);
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.message || "Đã có lỗi xảy ra!");
    }
  };

  useEffect(() => {
    if (isOpen) {
      resetFormData();
    }
  }, [isOpen, resetFormData]);

  const handleBenefitValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = Number(e.target.value);
    if (benefitType === BenefitType.DISCOUNT_PERCENT) {
      if (value < 0) value = 0;
      if (value > 50) value = 50;
    } else if (benefitType === BenefitType.FIXED_PRICE && value < 1) {
      value = 1;
    }
    form.setValue("BenefitValue", value);
  };

  useEffect(() => {
    if (
      promotionType === PROMOTION_TYPES.BUYXGETY &&
      filteredBenefitTypes.length === 1
    ) {
      form.setValue("BenefitType", filteredBenefitTypes[0].Code);
    }
  }, [promotionType, filteredBenefitTypes, form]);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        mode === "add"
          ? "Thêm mới khuyến mãi"
          : `Chỉnh sửa khuyến mãi "${promotion?.Name}"`
      }
      className="max-w-3xl"
      onSubmit={form.handleSubmit(handleSubmit)}
    >
      <FormProvider {...form}>
        <Form {...form}>
          <form className="space-y-4 max-h-[70vh] overflow-y-auto px-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                name="Name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Tên khuyến mãi <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className="w-full h-10 border rounded p-2"
                        placeholder="Nhập tên khuyến mãi"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="Description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mô tả</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className="w-full h-10 border rounded p-2"
                        placeholder="Nhập mô tả khuyến mãi"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <SelectField
                name="PromotionType"
                label="Hình thức khuyến mãi"
                required={true}
                placeholder="Chọn hình thức khuyến mãi"
                data={promotionTypes?.data ?? []}
                valueKey="Code"
                displayKey="DisplayAs"
                disabled={disablePromotionType}
                onValueChange={(val) => {
                  form.setValue("PromotionType", val);
                }}
              />

              <SelectField
                name="BenefitType"
                label="Loại khuyến mãi"
                required={true}
                placeholder="Chọn loại khuyến mãi"
                data={filteredBenefitTypes}
                valueKey="Code"
                displayKey="DisplayAs"
                disabled={disableBenefitType}
              />

              <SelectField
                name="SaleChannel"
                label="Áp dụng cho"
                required={true}
                placeholder="Chọn kênh bán hàng"
                data={saleChannel?.data ?? []}
                valueKey="Code"
                displayKey="DisplayAs"
              />

              <NumberInputField
                name="BenefitValue"
                label="Giá trị khuyến mãi"
                min={benefitType === BenefitType.DISCOUNT_PERCENT ? 0 : 1}
                disabled={disableBenefitValue}
                required
                onChange={handleBenefitValueChange}
                suffix={benefitType}
              />

              <NumberInputField
                name="MaxUsage"
                label="Số lượt tối đa"
                min={1}
                required
              />
              <NumberInputField
                name="MaxUsagePerCustomer"
                label="Số lượt tối đa mỗi khách hàng"
                min={1}
                required
              />
              <FormField
                control={form.control}
                name="DateRange.from"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>
                      Thời gian bắt đầu <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl className="w-full">
                      <DatePicker
                        value={field.value ? dayjs(field.value).toDate() : null}
                        onChange={(date) => {
                          if (date) {
                            const endOfDay = dayjs(date).endOf("day").toDate();
                            field.onChange(endOfDay);
                            const endDate = form.getValues("DateRange.to");
                            if (
                              endDate &&
                              dayjs(endDate).isBefore(dayjs(endOfDay), "day")
                            ) {
                              form.setValue("DateRange.to", null);
                            }
                          } else {
                            field.onChange(null);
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
                name="DateRange.to"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Thời gian kết thúc</FormLabel>
                    <FormControl className="w-full">
                      <DatePicker
                        value={field.value}
                        onChange={(date) => {
                          if (date) {
                            const endOfDay = dayjs(date).endOf("day").toDate();
                            field.onChange(endOfDay);
                          } else {
                            field.onChange("");
                          }
                        }}
                        disableDate={(date) => {
                          const start = form.getValues("DateRange.from");
                          return start
                            ? dayjs(date).isBefore(dayjs(start), "day")
                            : false;
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <TextareaField
              name="Conditions"
              label="Điều kiện khuyến mãi"
              placeholder="Nhập điều kiện"
              required
              className="w-full h-10 border rounded p-2"
            />
            <TextareaField
              name="Note"
              label="Ghi chú"
              placeholder="Nhập ghi chú"
              className="w-full h-10 border rounded p-2 mb-5"
              numOfLines={2}
            />
          </form>
        </Form>
      </FormProvider>
    </FormModal>
  );
};
