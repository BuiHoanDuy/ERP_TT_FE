"use client";

import React, { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormCombobox } from "@/components/ui/combobox";
import { toast } from "sonner";
import PageContainer from "@/components/layout/page-container";

const warehouseImportSchema = z.object({
  code: z.string().min(1, "Vui lòng nhập mã phiếu"),
  warehouse: z.string().min(1, "Vui lòng chọn kho"),
  supplier: z.string().min(1, "Vui lòng chọn nhà cung cấp"),
  quantityOrder: z.number().min(1, "Số lượng đặt phải lớn hơn 0"),
  price: z.number().min(0, "Giá trị không hợp lệ"),
});

type WarehouseImportFormValues = z.infer<typeof warehouseImportSchema>;

export const WarehouseImportForm: React.FC = () => {
  const form = useForm<WarehouseImportFormValues>({
    resolver: zodResolver(warehouseImportSchema),
    defaultValues: {
      code: "",
      warehouse: "",
      supplier: "",
      quantityOrder: 0,
      price: 0,
    },
  });

  const { handleSubmit } = form;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async () => {
    try {
      setIsSubmitting(true);
      toast.success("Tạo phiếu nhập kho thành công");
    } catch (err) {
      toast.error("Có lỗi khi tạo phiếu");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer>
      <div className="container mx-auto py-6">
        <h1 className="text-2xl font-bold">Tạo Phiếu Nhập Kho</h1>
        <div className="bg-white p-6 w-full">
          <FormProvider {...form}>
            <Form {...form}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Thông tin phiếu</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="code"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Mã phiếu <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <input
                                {...field}
                                className="w-full h-8 border rounded-md p-2 text-sm"
                                placeholder="Nhập mã phiếu"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="warehouse"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Kho <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <FormCombobox
                                value={field.value}
                                onChange={field.onChange}
                                options={[
                                  { value: "kho-1", label: "Kho 1" },
                                  { value: "kho-2", label: "Kho 2" },
                                ]}
                                placeholder="Chọn kho"
                                searchPlaceholder="Tìm kho"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="supplier"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Nhà cung cấp{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <FormCombobox
                                value={field.value}
                                onChange={field.onChange}
                                options={[
                                  { value: "supplier-1", label: "NCC A" },
                                  { value: "supplier-2", label: "NCC B" },
                                ]}
                                placeholder="Chọn nhà cung cấp"
                                searchPlaceholder="Tìm nhà cung cấp"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Thông tin số lượng & giá</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="quantityOrder"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Số lượng đặt{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <input
                                type="number"
                                {...field}
                                className="w-full h-8 border rounded-md p-2 text-sm"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Giá trị đơn (VND){" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <input
                                type="number"
                                {...field}
                                className="w-full h-8 border rounded-md p-2 text-sm"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </div>

                <div className="flex justify-end gap-4 mt-6">
                  <Button
                    variant="outline"
                    type="button"
                    className="cursor-pointer"
                    onClick={() => {}}
                    disabled={isSubmitting}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    className="cursor-pointer"
                    disabled={isSubmitting}
                  >
                    Lưu
                  </Button>
                </div>
              </form>
            </Form>
          </FormProvider>
        </div>
      </div>
    </PageContainer>
  );
};
