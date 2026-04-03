"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { FormCombobox } from "@/components/ui/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetMainDepartmentsQuery } from "@/store/features/department/departmentApi";

type Option = { value: string; label: string };

type AdditionalInfoSidebarProps = {
  seller: string;
  onSellerChange: (value: string) => void;
  sellersOptions: Option[];
  source: string;
  onSourceChange: (value: string) => void;
  sourceOptions: Option[];
  branchId?: string;
  onBranchChange?: (value: string) => void;
  deliveryAppointmentTime: Date | undefined;
  onDeliveryAppointmentTimeChange: (date: Date | undefined) => void;
};

const AdditionalInfoSidebar: React.FC<AdditionalInfoSidebarProps> = ({
  seller,
  onSellerChange,
  sellersOptions,
  source,
  onSourceChange,
  sourceOptions,
  branchId,
  onBranchChange,
  deliveryAppointmentTime,
  onDeliveryAppointmentTimeChange,
}) => {
  const { data: mainDepartmentsRes } = useGetMainDepartmentsQuery();
  const mainDepartments = mainDepartmentsRes?.data || [];
  return (
    <div className="space-y-6 w-[30%]">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Thông tin bổ sung</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="w-[100%]">
            <Label className="text-sm">Bán tại</Label>
            <Select value={branchId} onValueChange={(v) => onBranchChange?.(v)}>
              <SelectTrigger className="w-[100%]">
                <SelectValue placeholder="--Chọn chi nhánh--" />
              </SelectTrigger>
              <SelectContent>
                {mainDepartments.map((d: any) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Bán bởi</Label>
            <FormCombobox
              value={seller}
              onChange={(v) => onSellerChange(v as string)}
              options={sellersOptions as any}
              placeholder="Chọn nhân viên"
              searchPlaceholder="Tìm kiếm"
              emptyMessage="Không tìm thấy"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Nguồn</Label>
            <FormCombobox
              value={source}
              onChange={(v) => onSourceChange(v as string)}
              options={sourceOptions as any}
              placeholder="Chọn nguồn"
              searchPlaceholder="Tìm kiếm"
              emptyMessage="Không tìm thấy"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Hẹn giao</Label>
            <div className="relative">
              <DatePicker
                value={deliveryAppointmentTime}
                onChange={(v) => onDeliveryAppointmentTimeChange(v)}
                placeholder="Chọn thời gian"
                className="w-full"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdditionalInfoSidebar;
