"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";
import CustomerFormFields from "./customer-form-fields";
import { useCreateCustomerMutation } from "@/store/features/customer/customerApi";
import { useGetAllCustomerGroupQuery } from "@/store/features/customer/customerApi";
import { useGetCustomerTypeQuery } from "@/store/features/code/codeApi";
import {
  customerCreateSchema,
  type CustomerCreateFormValues,
} from "@/utils/validation";
import { Form } from "@/components/ui/form";
import { toast } from "sonner";

interface AddCustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CustomerFormData) => void;
  defaultEmployeeName?: string;
  defaultEmployeeId?: string;
}

interface CustomerFormData {
  name: string;
  phoneNumber: string;
  staff: string;
  address: string;
  customerGroup: string;
  customerType: string;
  birthDate?: Date;
  taxCode: string;
  note: string;
}

export default function AddCustomerDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultEmployeeName,
}: AddCustomerDialogProps) {
  const [expanded, setExpanded] = useState(false);
  const [createCustomer, { isLoading }] = useCreateCustomerMutation();
  const { data: groupsRes, isLoading: loadingGroups } =
    useGetAllCustomerGroupQuery(undefined, { skip: !open });
  const { data: customerTypesRes, isLoading: loadingTypes } =
    useGetCustomerTypeQuery(undefined, { skip: !open });
  const form = useForm<CustomerCreateFormValues>({
    resolver: zodResolver(customerCreateSchema),
    mode: "onSubmit",
    defaultValues: {
      name: "",
      phoneNumber: "",
      customerGroup: "",
      staff: defaultEmployeeName || "",
      address: "",
      customerType: "INDIVIDUAL",
      birthDate: undefined,
      taxCode: "",
      note: "",
      email: "",
    },
  });
  const handleClose = () => {
    onOpenChange(false);
    form.reset();
    setExpanded(false);
  };

  useEffect(() => {
    if (defaultEmployeeName) {
      form.setValue("staff", defaultEmployeeName);
    }
  }, [defaultEmployeeName, form]);

  useEffect(() => {
    const types = (customerTypesRes?.data as any[]) || [];
    if (!types.length) return;
    const individual = types.find(
      (t: any) => t?.Code === "INDIVIDUAL" || t?.code === "INDIVIDUAL"
    );
    if (!individual) return;
    const code = individual?.Code || individual?.code;
    if (code) {
      form.setValue("customerType", String(code), { shouldDirty: false });
    }
  }, [customerTypesRes, form]);

  const onSubmitForm = async (values: CustomerCreateFormValues) => {
    try {
      const rawGroup: any = (values as any).customerGroup;
      const rawType: any = (values as any).customerType;
      const normalizedGroup =
        typeof rawGroup === "string"
          ? rawGroup
          : rawGroup?.code || rawGroup?.Code || rawGroup?.id || rawGroup?.Id
            ? String(
                rawGroup.code || rawGroup.Code || rawGroup.id || rawGroup.Id
              )
            : undefined;
      const normalizedType =
        typeof rawType === "string"
          ? rawType
          : rawType?.code || rawType?.Code
            ? String(rawType.code || rawType.Code)
            : undefined;

      const payload: any = {
        name: values.name,
        phoneNumber: values.phoneNumber,
        staff: values.staff,
        address: values.address,
        customerGroup: normalizedGroup,
        customerType: normalizedType,
        birthDate: values.birthDate,
        taxCode: values.taxCode,
        note: (values as any).note,
        email: (values as any).email,
      };
      [
        "address",
        "taxCode",
        "note",
        "customerType",
        "staff",
        "email",
        "birthDate",
      ].forEach((key) => {
        const v = payload[key];
        if (v === "" || v === undefined || v === null) delete payload[key];
      });

      await createCustomer(payload).unwrap();
      onSubmit?.(payload as any);
      handleClose();
      toast.success("Tạo khách hàng thành công");
    } catch (error: any) {
      const msg = error?.data?.message || "Tạo khách hàng thất bại";
      toast.error(msg);
    }
  };

  return (
    <Modal
      title="Thêm mới khách hàng"
      description=""
      isOpen={open}
      onClose={handleClose}
      className="[&_.dialog-title]:text-xl"
    >
      <div className="w-full max-w-6xl max-h-[80vh] overflow-y-auto pl-2 md:pl-3 pr-2 md:pr-3">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmitForm)}
            className="space-y-6"
          >
            {/* Form Fields */}
            <CustomerFormFields
              form={form}
              expanded={expanded}
              customerGroups={(groupsRes?.data as any[]) ?? []}
              customerTypes={(customerTypesRes?.data as any[]) ?? []}
              loadingGroups={loadingGroups}
              loadingTypes={loadingTypes}
            />

            {/* Expand/Collapse Button */}
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setExpanded(!expanded)}
                className="text-blue-600 hover:text-blue-700 border-blue-600 hover:border-blue-700"
              >
                {expanded ? (
                  <>
                    <Minus className="h-4 w-4 mr-2" />
                    Thu gọn
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Mở rộng
                  </>
                )}
              </Button>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={handleClose}>
                Hủy
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Đang lưu..." : "Thêm khách hàng"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </Modal>
  );
}
