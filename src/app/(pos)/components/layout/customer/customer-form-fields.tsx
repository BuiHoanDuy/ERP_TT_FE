import React from "react";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { PhoneInput } from "@/components/ui/phone-input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { CustomerCreateFormValues } from "@/utils/validation";

interface CustomerFormFieldsProps {
  form: UseFormReturn<CustomerCreateFormValues>;
  expanded: boolean;
  customerGroups?: Array<{ id: string; displayAs?: string; code?: string }>;
  customerTypes?: Array<{
    id: string;
    displayAs?: string;
    code?: string;
    name?: string;
  }>;
  loadingGroups?: boolean;
  loadingTypes?: boolean;
}

export default function CustomerFormFields({
  form,
  expanded,
  customerGroups = [],
  customerTypes = [],
  loadingGroups,
  loadingTypes,
}: CustomerFormFieldsProps) {
  return (
    <div className="space-y-6">
      {/* Main Fields */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Customer Name */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel>
                  Tên khách hàng <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Nhập tên khách hàng" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Phone */}
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel>
                  Số điện thoại <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <PhoneInput
                    value={field.value}
                    onChange={(v) => field.onChange(v)}
                    international
                    defaultCountry="VN"
                    placeholder="Nhập số điện thoại"
                    maxLength={20}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Customer Group - required and always visible */}
          <FormField
            control={form.control}
            name="customerGroup"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel>
                  Nhóm khách hàng <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Select
                    value={field.value}
                    onValueChange={(value) => field.onChange(value)}
                  >
                    <SelectTrigger className="w-full overflow-hidden whitespace-nowrap text-ellipsis">
                      <SelectValue
                        placeholder={
                          loadingGroups ? "Đang tải..." : "Chọn nhóm khách hàng"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {(customerGroups ?? []).map((g) => {
                        const value = g.code || (g as any).Code || String(g.id);
                        const label =
                          [g.code || "", g.displayAs || ""]
                            .filter(Boolean)
                            .join(" - ") || value;
                        return (
                          <SelectItem key={value} value={String(value)}>
                            {label}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Responsible Staff */}
          <FormField
            control={form.control}
            name="staff"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel>Nhân viên phụ trách</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    readOnly
                    placeholder="Nhân viên phụ trách"
                    className="bg-gray-50 cursor-not-allowed"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Address Section - only detailed address */}
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-medium text-gray-700">
                  Địa chỉ chi tiết
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Nhập địa chỉ chi tiết (số nhà, tên đường, tòa nhà...)"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Additional Fields */}
      {expanded && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nhập email" type="email" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Customer Type */}
            <FormField
              control={form.control}
              name="customerType"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Loại khách hàng</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full overflow-hidden whitespace-nowrap text-ellipsis">
                        <SelectValue
                          placeholder={
                            loadingTypes
                              ? "Đang tải..."
                              : "Chọn loại khách hàng"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {(customerTypes ?? []).map((r) => {
                          const value =
                            (r as any).code ||
                            (r as any).Code ||
                            (r as any).id ||
                            (r as any).Id;
                          return (
                            <SelectItem key={value} value={String(value)}>
                              {[
                                (r as any).code || (r as any).Code || "",
                                (r as any).description ||
                                  (r as any).Description ||
                                  (r as any).title ||
                                  (r as any).Title ||
                                  "",
                              ]
                                .filter(Boolean)
                                .join(" - ") || String(value)}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Birth Date */}
            <FormField
              control={form.control}
              name="birthDate"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Ngày sinh</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value as any}
                      onChange={(date) => field.onChange(date || undefined)}
                      placeholder="Chọn ngày sinh"
                      className="w-full"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Tax Code */}
            <FormField
              control={form.control}
              name="taxCode"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Mã số thuế</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nhập mã số thuế" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
}
