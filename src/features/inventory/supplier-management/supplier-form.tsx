"use client";

import React, { useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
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
import { supplierAllSchema } from "@/utils/validation";
import { CreateSupplier, Supplier, UpdateSupplier } from "@/types/supplier";
import { Controller } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddSupplierMutation,
  useUpdateSupplierMutation,
  useGetSupplierTypeQuery,
  useGetSupplierGroupQuery,
} from "@/store/features/supplier/supplierApi";
import { PhoneInput } from "@/components/ui/phone-input";
import { Button } from "@/components/ui/button";

type SupplierFormValues = z.infer<typeof supplierAllSchema>;

interface SupplierFormProps {
  mode: "add" | "edit" | "view";
  supplier?: Supplier;
  onSuccess: () => void;
  onCancel: () => void;
  readonly?: boolean;
}

export const SupplierForm: React.FC<SupplierFormProps> = ({
  mode,
  supplier,
  onSuccess,
  onCancel,
}) => {
  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierAllSchema),
    defaultValues: {
      Name: "",
      TaxCode: "",
      Address: "",
      ContactPerson: "",
      PhoneNumber: "",
      Email: "",
      SupplierGroup: "",
      SupplierType: "",
      DebtLimit: 0,
      Note: "",
      SupplierCode: "",
    },
  });

  const [addSupplier] = useAddSupplierMutation();
  const [updateSupplier] = useUpdateSupplierMutation();

  const { data: supplierTypes } = useGetSupplierTypeQuery({});
  const { data: supplierGroups } = useGetSupplierGroupQuery({});

  const resetFormData = useCallback(() => {
    if (mode === "edit" && supplier) {
      form.reset({
        Name: supplier.Name || "",
        TaxCode: supplier.TaxCode || "",
        Address: supplier.Address || "",
        ContactPerson: supplier.ContactPerson || "",
        PhoneNumber: supplier.PhoneNumber || "",
        Email: supplier.Email || "",
        SupplierGroup: supplier.SupplierGroup || "",
        SupplierType: supplier.SupplierType || "",
        DebtLimit: supplier.DebtLimit || 0,
        Note: supplier.Note || "",
        SupplierCode: supplier.SupplierCode || "",
      });
    } else {
      form.reset({
        Name: "",
        TaxCode: "",
        Address: "",
        ContactPerson: "",
        PhoneNumber: "",
        Email: "",
        SupplierGroup: "",
        SupplierType: "",
        DebtLimit: 0,
        Note: "",
        SupplierCode: "",
      });
    }
  }, [mode, supplier, form]);

  useEffect(() => {
    resetFormData();
  }, [resetFormData]);

  const onSubmit = async (data: SupplierFormValues) => {
    try {
      if (mode === "add") {
        const createPayload: CreateSupplier = {
          Name: data.Name,
          TaxCode: data.TaxCode,
          Address: data.Address,
          ContactPerson: data.ContactPerson,
          PhoneNumber: data.PhoneNumber,
          Email: data.Email || "",
          SupplierGroup: data.SupplierGroup,
          SupplierType: data.SupplierType,
          DebtLimit: data.DebtLimit,
          Note: data.Note || "",
          SupplierCode: data.SupplierCode || "",
        };
        await addSupplier({ body: createPayload }).unwrap();
        toast.success("Thêm nhà cung cấp thành công");
        onSuccess();
      } else {
        const updatePayload: UpdateSupplier = {
          ...data,
        };
        if (!supplier?.Id) {
          toast.error("Không có Id nhà cung cấp");
          return;
        }
        await updateSupplier({ id: supplier.Id, body: updatePayload }).unwrap();
        toast.success("Cập nhật nhà cung cấp thành công");
        onSuccess();
      }
    } catch (error: any) {
      toast.error(error.data?.message ?? "Có lỗi xảy ra");
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          {mode === "add" ? "Thêm mới nhà cung cấp" : "Cập nhật nhà cung cấp"}
        </h1>
        <Button type="submit" onClick={onCancel}>
          Quay lại danh sách
        </Button>
      </div>
      <Form {...form}>
        {/* First row: Thông tin cơ bản and Thông tin liên hệ side by side */}
        <div className="flex gap-6 mb-6">
          {/* Thông tin cơ bản - 70% */}
          <div
            className="flex-1 border border-gray-200 rounded-lg p-4"
            style={{ flex: "7" }}
          >
            <h3 className="text-lg font-semibold mb-4">Thông tin cơ bản</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full width */}
              <FormField
                control={form.control}
                name="Name"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>
                      Tên nhà cung cấp<span className="text-red-500"> *</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập tên nhà cung cấp"
                        {...field}
                        maxLength={100}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Half width left */}
              <FormField
                control={form.control}
                name="SupplierCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Mã nhà cung cấp <span className="text-red-500"> *</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Nhập mã nhà cung cấp" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Half width right */}
              <FormField
                control={form.control}
                name="TaxCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Mã số thuế<span className="text-red-500"> *</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Nhập mã số thuế" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Full width */}
              <FormField
                control={form.control}
                name="Address"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>
                      Địa chỉ<span className="text-red-500"> *</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập địa chỉ"
                        {...field}
                        maxLength={200}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Thông tin liên hệ - 30% */}
          <div
            className="flex-1 border border-gray-200 rounded-lg p-4"
            style={{ flex: "3" }}
          >
            <h3 className="text-lg font-semibold mb-4">Thông tin liên hệ</h3>
            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="ContactPerson"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Người liên hệ <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập người liên hệ"
                        {...field}
                        maxLength={200}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="PhoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Số điện thoại <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <PhoneInput
                        placeholder="Nhập số điện thoại"
                        {...field}
                        defaultCountry="VN"
                        international={false}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="Email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập email"
                        {...field}
                        maxLength={50}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>

        {/* Phân loại & Kinh doanh - Full width */}
        <div className="mb-6 border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Phân loại & Kinh doanh</h3>
          <div className="grid grid-cols-1 gap-4">
            <FormField
              control={form.control}
              name="SupplierGroup"
              render={() => (
                <FormItem>
                  <FormLabel>
                    Nhóm nhà cung cấp<span className="text-red-500"> *</span>
                  </FormLabel>
                  <FormControl>
                    <Controller
                      control={form.control}
                      name="SupplierGroup"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Chọn nhóm nhà cung cấp" />
                          </SelectTrigger>
                          <SelectContent className="max-h-[220px]">
                            {supplierGroups?.data?.map((group) => (
                              <SelectItem key={group.Id} value={group.Code}>
                                {group.Title || "Unknown"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="SupplierType"
              render={() => (
                <FormItem>
                  <FormLabel>
                    Loại nhà cung cấp <span className="text-red-500"> *</span>
                  </FormLabel>
                  <FormControl>
                    <Controller
                      control={form.control}
                      name="SupplierType"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Chọn loại nhà cung cấp" />
                          </SelectTrigger>
                          <SelectContent className="max-h-[220px]">
                            {supplierTypes?.data?.map((type) => (
                              <SelectItem key={type.Id} value={type.Code}>
                                {type.Title || "Unknown"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="DebtLimit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Hạn mức công nợ<span className="text-red-500"> *</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Nhập hạn mức công nợ"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="Note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ghi chú</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập ghi chú"
                      {...field}
                      maxLength={500}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="flex justify-end mt-6">
          <Button type="submit" onClick={form.handleSubmit(onSubmit)}>
            {mode === "add" ? "Thêm" : "Cập nhật"}
          </Button>
        </div>
      </Form>
    </div>
  );
};
