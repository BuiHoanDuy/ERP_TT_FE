"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/ui/form-modal";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PhoneInput } from "@/components/ui/phone-input";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
import { useCreateCustomerMutation } from "@/store/features/customer/customerApi";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/error";

const customerSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên khách hàng").max(200),
  email: z.string().email("Email không hợp lệ").optional().or(z.literal("")),
  phoneNumber: z.string().min(1, "Vui lòng nhập số điện thoại"),
  address: z.string().optional().or(z.literal("")),
  taxCode: z.string().optional().or(z.literal("")),
  contactPerson: z.string().optional().or(z.literal("")),
  customerType: z.string().optional().or(z.literal("")),
  customerGroup: z.string().min(1, "Vui lòng chọn nhóm khách hàng"),
  debtLimit: z
    .union([z.number(), z.string()])
    .optional()
    .transform((v) =>
      typeof v === "string" && v !== ""
        ? Number(v)
        : typeof v === "number"
          ? v
          : undefined
    ),
  note: z.string().optional().or(z.literal("")),
  status: z.string().optional(),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;

interface AddCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCustomerAdded: (customer: any) => void;
}

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({
  open,
  onOpenChange,
}) => {
  const { data: customerGroupData } = useGetCodesbyTypeQuery({
    type: "CustomerGroup",
  });

  const [
    createCustomer,
    {
      isLoading: isCreating,
      data: createData,
      isSuccess: isCreated,
      error: createError,
    },
  ] = useCreateCustomerMutation();

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      address: "",
      taxCode: "",
      contactPerson: "",
      customerType: "",
      customerGroup: "",
      debtLimit: undefined,
      note: "",
      status: "ACT",
    },
  });

  useEffect(() => {
    if (isCreated && createData?.succeeded) {
      onOpenChange(false);
      toast.success("Thêm khách hàng thành công");
    }
  }, [isCreated, createData]);

  useEffect(() => {
    if (createError) {
      toast.error(extractErrorMessage(createError));
    }
  }, [createError]);

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const handleSubmit = async (data: CustomerFormValues) => {
    await createCustomer(data);
  };

  return (
    <FormModal
      isOpen={open}
      onClose={handleClose}
      title="Thêm khách hàng"
      description="Vui lòng điền thông tin khách hàng"
      showFooter={false}
      className="max-w-2xl"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Tên khách hàng <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập tên khách hàng"
                      maxLength={200}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập email khách hàng"
                      maxLength={200}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Địa chỉ</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập địa chỉ khách hàng"
                      maxLength={200}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Số điện thoại <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <PhoneInput
                      {...field}
                      international
                      placeholder="Nhập số điện thoại khách hàng"
                      maxLength={20}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="taxCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mã thuế</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập mã thuế(nếu có)"
                      maxLength={100}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ghi chú</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Nhập ghi chú(nếu có)"
                      maxLength={100}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="contactPerson"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Người đại diện</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập người đại diện(nếu có)"
                      maxLength={100}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="customerGroup"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Nhóm khách hàng <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full m-0 !h-[40px] ">
                        <SelectValue placeholder="Chọn nhóm khách hàng" />
                      </SelectTrigger>
                      <SelectContent>
                        {customerGroupData?.data.map((opt) => (
                          <SelectItem key={opt.Code} value={opt.Code}>
                            {opt.DisplayAs}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isCreating}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? "Đang tạo..." : "Lưu"}
            </Button>
          </div>
        </form>
      </Form>
    </FormModal>
  );
};

export default AddCustomerModal;
