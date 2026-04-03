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
import { FormModal } from "@/components/ui/form-modal";
import { supplierAllSchema } from "@/utils/validation";
import { CreateSupplier, Supplier, UpdateSupplier } from "@/types/supplier";
import { FormCombobox } from "@/components/ui/combobox";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddSupplierMutation,
  useUpdateSupplierMutation,
  useGetSupplierTypeQuery,
  useGetSupplierGroupQuery,
} from "@/store/features/supplier/supplierApi";
import { PhoneInput } from "@/components/ui/phone-input";

type SupplierFormValues = z.infer<typeof supplierAllSchema>;

interface SupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  supplier?: Supplier;
}

export const SupplierModal: React.FC<SupplierModalProps> = ({
  isOpen,
  onClose,
  mode,
  supplier,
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

  const { data: supplierTypes } = useGetSupplierTypeQuery();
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
    if (isOpen) {
      resetFormData();
    }
  }, [isOpen, resetFormData]);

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
        onClose();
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
        onClose();
      }
      onClose();
    } catch (error: any) {
      toast.error(error.data?.message ?? "Có lỗi xảy ra");
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "add" ? "Tạo mới nhà cung cấp" : "Cập nhật nhà cung cấp"}
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <Form {...form}>
        <FormField
          control={form.control}
          name="Name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Tên nhà cung cấp<span className="text-red-500">*</span>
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
        <FormField
          control={form.control}
          name="TaxCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Mã số thuế<span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Input placeholder="Nhập mã số thuế" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="Address"
          render={({ field }) => (
            <FormItem className="col-span-2">
              <FormLabel>
                Địa chỉ<span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Input placeholder="Nhập địa chỉ" {...field} maxLength={200} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
                <Input placeholder="Nhập email" {...field} maxLength={50} />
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
                Hạn mức công nợ<span className="text-red-500">*</span>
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
          name="SupplierGroup"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Nhóm nhà cung cấp<span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <FormCombobox
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  placeholder="Chọn nhóm nhà cung cấp"
                  options={
                    supplierGroups?.data?.map((group) => ({
                      label: group.Title || "",
                      value: group.Id,
                    })) || []
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="SupplierType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Loại nhà cung cấp</FormLabel>
              <FormControl>
                <FormCombobox
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  placeholder="Chọn loại nhà cung cấp"
                  options={
                    supplierTypes?.data?.map((type) => ({
                      label: type.Title ?? "",
                      value: type.Id,
                    })) || []
                  }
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
            <FormItem className="col-span-2">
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
      </Form>
    </FormModal>
  );
};
