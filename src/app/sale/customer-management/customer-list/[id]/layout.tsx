"use client";

import {
  useGetCustomerByIdQuery,
  useUpdateCustomerMutation,
} from "@/store/features/customer/customerApi";
import { useParams, useRouter, usePathname } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage } from "@/utils/error";
import type { CustomerFormData } from "@/types/customer";
import { PhoneInput } from "@/components/ui/phone-input";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";

export default function CustomerProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { id } = useParams();
  const router = useRouter();
  const pathname = usePathname();

  const { data: customerData, isLoading } = useGetCustomerByIdQuery(
    id as string
  );
  const [updateCustomer, { isLoading: isSaving }] = useUpdateCustomerMutation();

  const { data: customerGroupData } = useGetCodesbyTypeQuery({
    type: "CustomerGroup",
  });
  const { data: customerTypeData } = useGetCodesbyTypeQuery({
    type: "CustomerType",
  });

  const [form, setForm] = useState<CustomerFormData>({
    name: "",
    email: "",
    phoneNumber: "",
    address: "",
    taxCode: "",
    contactPerson: "",
    customerGroup: "",
    customerType: "",
    debtLimit: undefined,
    note: "",
    status: undefined,
  });
  const [original, setOriginal] = useState<CustomerFormData | null>(null);

  const customer = customerData?.data;

  const handleBackCustomerList = () => {
    router.push(`/sale/customer-management/customer-list`);
  };

  useEffect(() => {
    if (!customer) return;
    const normalized: CustomerFormData = {
      name: customer.name || "",
      email: customer.email || "",
      phoneNumber: customer.phoneNumber || "",
      address: customer.address || "",
      taxCode: customer.taxCode || "",
      contactPerson: customer.contactPerson || "",
      customerGroup: customer.customerGroup || "",
      customerType: customer.customerType || "",
      debtLimit:
        typeof customer.debtLimit === "number" ? customer.debtLimit : undefined,
      note: customer.note || "",
      status: customer.status || undefined,
    };
    setForm(normalized);
    setOriginal(normalized);
  }, [customer]);

  const isDirty = useMemo(() => {
    if (!original) return false;
    const a = { ...original, debtLimit: original.debtLimit ?? null } as const;
    const b = { ...form, debtLimit: form.debtLimit ?? null } as const;
    return JSON.stringify(a) !== JSON.stringify(b);
  }, [form, original]);

  const handleSave = async () => {
    if (!id || !isDirty) return;
    try {
      const payload: CustomerFormData = {
        ...form,
        email: form.email?.trim() || undefined,
        phoneNumber: form.phoneNumber?.trim() || undefined,
        address: form.address?.trim() || undefined,
        taxCode: form.taxCode?.trim() || undefined,
        contactPerson: form.contactPerson?.trim() || undefined,
        customerGroup: form.customerGroup?.toUpperCase() || undefined,
        customerType: form.customerType?.trim() || undefined,
        note: form.note?.trim() || undefined,
        status: form.status?.trim() || undefined,
      };
      await updateCustomer({ id: id as string, data: payload }).unwrap();
      toast.success("Cập nhật thành công!");
      setOriginal(payload);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Cập nhật thất bại!"));
    }
  };

  const currentTab = (() => {
    if (pathname.includes("/orders")) return "orders";
    if (pathname.includes("/quotations")) return "quotations";
    if (pathname.includes("/company")) return "company";
    if (pathname.includes("/addresses")) return "addresses";
    if (pathname.includes("/points")) return "points";
    return "orders";
  })();

  const handleTabChange = (value: string) => {
    router.push(`/sale/customer-management/customer-list/${id}/${value}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">
            Đang tải thông tin khách hàng...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Hồ sơ khách hàng</h1>
      </div>

      <Card className="bg-gray-50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">
            Thông tin khách hàng
          </CardTitle>
          <div className="flex items-center space-x-3">
            <Button
              className="bg-primary hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed"
              onClick={handleSave}
              disabled={!isDirty || isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2 " />
              )}
              Lưu
            </Button>
            <Button
              variant="outline"
              className="bg-gray-100 hover:bg-gray-200"
              onClick={handleBackCustomerList}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Quay lại danh sách
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Tên khách hàng</Label>
              <Input
                id="customerName"
                value={form.name ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Số điện thoại</Label>
              <PhoneInput
                id="phoneNumber"
                international
                value={form.phoneNumber ?? ""}
                onChange={(v) =>
                  setForm((prev) => ({
                    ...prev,
                    phoneNumber: (v as string) || "",
                  }))
                }
                className="bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={form.email ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                className="bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxCode">Mã số thuế</Label>
              <Input
                id="taxCode"
                value={form.taxCode ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, taxCode: e.target.value }))
                }
                className="bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customerGroup">Nhóm khách hàng</Label>
              <Select
                value={form.customerGroup || ""}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, customerGroup: v }))
                }
              >
                <SelectTrigger className="bg-white w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="w-full">
                  {customerGroupData?.data.map((item) => (
                    <SelectItem key={item.Code} value={item.Code}>
                      {item.DisplayAs}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerRank">Loại khách hàng</Label>
              <Select
                value={form.customerType || ""}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, customerType: v }))
                }
              >
                <SelectTrigger className="bg-white w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="w-full">
                  {customerTypeData?.data.map((item) => (
                    <SelectItem key={item.Code} value={item.Code}>
                      {item.DisplayAs}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactPerson">Người liên hệ</Label>
              <Input
                id="contactPerson"
                value={form.contactPerson ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    contactPerson: e.target.value,
                  }))
                }
                className="bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="debt">Công nợ</Label>
              <Input
                id="debt"
                inputMode="numeric"
                value={
                  typeof form.debtLimit === "number" && !isNaN(form.debtLimit)
                    ? `${form.debtLimit.toLocaleString("vi-VN")} ₫`
                    : form.debtLimit
                      ? `${Number(form.debtLimit).toLocaleString("vi-VN")} ₫`
                      : ""
                }
                onChange={(e) => {
                  const raw = e.target.value;
                  const digitsOnly = raw.replace(/[^0-9]/g, "");
                  const num = digitsOnly ? Number(digitsOnly) : undefined;
                  setForm((prev) => ({ ...prev, debtLimit: num }));
                }}
                placeholder="0 ₫"
                className="bg-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Địa chỉ</Label>
            <Input
              id="address"
              value={form.address ?? ""}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, address: e.target.value }))
              }
              className="bg-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Thêm ghi chú mới</Label>
            <Textarea
              id="notes"
              placeholder="Nhập thông tin ghi chú"
              value={form.note ?? ""}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, note: e.target.value }))
              }
              className="bg-white min-h-[100px]"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">
            Lịch sử khách hàng
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <Tabs
            value={currentTab}
            onValueChange={handleTabChange}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="orders">Đơn hàng</TabsTrigger>
              <TabsTrigger value="quotations">Báo giá</TabsTrigger>
              <TabsTrigger value="company">Công ty</TabsTrigger>
              <TabsTrigger value="addresses">Danh sách địa chỉ</TabsTrigger>
              <TabsTrigger value="points">Lịch sử điểm KH</TabsTrigger>
            </TabsList>{" "}
            <div className="mt-6">
              <TabsContent value={currentTab}>{children}</TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
