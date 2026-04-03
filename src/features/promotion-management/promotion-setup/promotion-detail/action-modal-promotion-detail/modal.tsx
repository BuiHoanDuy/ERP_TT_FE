"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useForm, FormProvider, Form, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { FormModal } from "@/components/ui/form-modal";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useGetProductsForSelectQuery } from "@/store/features/product/productApi";
import { useAddPromotionDetailMutation } from "@/store/features/promotion-detail/promotionDetailApi";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { ProductForSelect } from "@/types/product";
import { promotionDetailSchema } from "@/utils";
import { SelectField } from "@/components/ui/select-field";
import { NumberInputField } from "@/components/ui/number-input-field";
import { TextareaField } from "@/components/ui/text-area-field";

type PromotionDetailFormValues = z.infer<typeof promotionDetailSchema>;

interface PromotionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  promotion?: PromotionDetailFormValues;
  promotionId: string;
  promotionType: string;
}

export const PromotionDetailModal: React.FC<PromotionDetailModalProps> = ({
  isOpen,
  onClose,
  promotion,
  promotionId,
  promotionType,
}) => {
  const form = useForm<PromotionDetailFormValues>({
    resolver: zodResolver(promotionDetailSchema),
    defaultValues: {
      ProductId: "",
      Quantity: 1,
      Price: 0,
      Note: "",
      IsGift: false,
    },
  });

  const [addPromotionDetail] = useAddPromotionDetailMutation();
  const [currency, setCurrency] = useState<string>("VND");
  const [selectedProduct, setSelectedProduct] =
    useState<ProductForSelect | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const debouncedSetSearch = useDebouncedCallback((value: string) => {
    setSearchTerm(value);
  }, 300);

  const { data: productList, isLoading } = useGetProductsForSelectQuery({
    search: searchTerm,
  });

  const isGift = useWatch({ control: form.control, name: "IsGift" });

  const resetFormData = useCallback(() => {
    if (promotion) {
      form.reset({
        ProductId: promotion.ProductId || "",
        Quantity: promotion.Quantity || 1,
        Price: promotion.Price || 0,
        Note: promotion.Note || "",
        IsGift: promotion.IsGift || false,
      });
      setCurrency("VND");
    } else {
      form.reset({
        ProductId: "",
        Quantity: 1,
        Price: 0,
        Note: "",
        IsGift: false,
      });
      setCurrency("VND");
    }
  }, [promotion, form]);

  const handleSubmit = async (values: PromotionDetailFormValues) => {
    try {
      const payload = {
        ...values,
        PromotionId: promotionId,
      };

      delete (payload as any).IsGift;

      const result = await addPromotionDetail({ body: payload }).unwrap();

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

  const handleProductSelected = (value: string, product?: ProductForSelect) => {
    if (product) {
      setSelectedProduct(product);
      if (!isGift) {
        form.setValue("Price", Number(product.Price) ?? 0);
      }
      setCurrency(product.Currency || "VND");
    }
  };

  useEffect(() => {
    if (isOpen) {
      resetFormData();
    }
  }, [isOpen, resetFormData]);

  useEffect(() => {
    if (!isGift && selectedProduct) {
      form.setValue("Price", Number(selectedProduct.Price) ?? 0);
    } else if (isGift) {
      form.setValue("Price", 0);
    }
  }, [isGift, selectedProduct, form]);

  const handleProductChange = (value: string) => {
    const product = productList?.data?.find((p) => p.Id === value);
    handleProductSelected(value, product);
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={"Thêm mới chi tiết khuyến mãi"}
      className="max-w-3xl"
      onSubmit={form.handleSubmit(handleSubmit)}
    >
      <FormProvider {...form}>
        <Form {...form}>
          <form className="space-y-4 max-h-[70vh] overflow-y-auto px-4">
            <div className="grid grid-cols-2 gap-4">
              <SelectField
                name="ProductId"
                label="Sản phẩm"
                required={true}
                placeholder="Chọn sản phẩm"
                data={productList?.data || []}
                isLoading={isLoading}
                valueKey="Id"
                displayKey="Name"
                onSearch={debouncedSetSearch}
                onValueChange={(value) => handleProductChange(value)}
                showThumbnail={true}
                showProductCode={true}
              />
              <NumberInputField
                name="Quantity"
                label="Số lượng"
                min={1}
                required
              />
              <FormField
                name="Price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Giá trị sản phẩm áp dụng{" "}
                      <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <div className="flex items-center">
                        <Input
                          type="number"
                          min={0}
                          value={field.value ?? ""}
                          onChange={(e) => {
                            const num = e.target.valueAsNumber;
                            field.onChange(isNaN(num) ? undefined : num);
                          }}
                          required={true}
                          className="w-full h-10 border rounded p-2"
                          disabled={true}
                        />
                        <span className="ml-2 text-sm text-gray-600">
                          {currency}
                        </span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <TextareaField
                name="Note"
                label="Ghi chú"
                placeholder="Nhập ghi chú"
              />
            </div>
            {promotionType === "BUYXGETY" && (
              <FormField
                name="IsGift"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="-mt-1">Tặng</FormLabel>
                  </FormItem>
                )}
              />
            )}
          </form>
        </Form>
      </FormProvider>
    </FormModal>
  );
};
