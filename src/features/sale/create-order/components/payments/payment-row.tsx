"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type PaymentRowModel = {
  id: string;
  method?: string;
  amount?: number;
  cashier?: string;
  date?: Date | undefined;
  status?: "pending" | "confirmed";
  isEditing?: boolean;
};

type RowProps = {
  row: PaymentRowModel;
  onChange: (patch: Partial<PaymentRowModel>) => void;
};

const PaymentRow: React.FC<RowProps> = ({ row, onChange }) => {
  return (
    <div className="grid grid-cols-12 items-center px-3 py-3 border-t gap-2">
      <div className="col-span-1 text-sm"></div>
      <div className="col-span-2">
        <Select
          value={row.method}
          onValueChange={(v) => onChange({ method: v })}
          disabled={!row.isEditing}
        >
          <SelectTrigger className="h-8">
            <SelectValue placeholder="--Chọn--" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cash">Tiền mặt</SelectItem>
            <SelectItem value="bank-transfer">CK TCB CTY</SelectItem>
            <SelectItem value="card">Thẻ</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="col-span-2">
        <Input
          className="h-8 text-right"
          placeholder="0"
          value={row.amount ?? ""}
          onChange={(e) =>
            onChange({ amount: parseInt(e.target.value || "0") })
          }
          disabled={!row.isEditing}
        />
      </div>
      <div className="col-span-2">
        <Select
          value={row.cashier}
          onValueChange={(v) => onChange({ cashier: v })}
          disabled={!row.isEditing}
        >
          <SelectTrigger className="h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="nv-a">NV-A</SelectItem>
            <SelectItem value="nv-b">NV-B</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="col-span-2">
        <DatePicker
          className="w-full"
          value={row.date}
          onChange={(v) => onChange({ date: v })}
          disabled={!row.isEditing}
        />
      </div>
      <div className="col-span-3">
        <Select
          value={row.status}
          onValueChange={(v) => onChange({ status: v as any })}
          disabled={!row.isEditing}
        >
          <SelectTrigger className="h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Chờ CK</SelectItem>
            <SelectItem value="confirmed">Đã nhận</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default PaymentRow;
