"use client";

import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useGetOrganizationShippingTypesQuery,
  useGetInternalShippingPartnersQuery,
  useGetExternalShippingPartnersQuery,
} from "@/store/features/shipping/shippingApi";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";

type ShippingControlsProps = {
  method: string;
  partner: string;
  fee: string | number;
  note?: string;
  customer?:
    | { name?: string; phone?: string; address?: string }
    | null
    | undefined;
  onChange: (
    patch: Partial<{
      method: string;
      partner: string;
      fee: string | number;
      note?: string;
    }>
  ) => void;
};

const ShippingControls: React.FC<ShippingControlsProps> = ({
  method,
  partner,
  fee,
  note,
  customer,
  onChange,
}) => {
  const [customNote, setCustomNote] = useState("");
  const [showCustomNoteInput, setShowCustomNoteInput] = useState(false);

  const isPickup = method === "pickup" || method === "LOG_PICKUP";
  const hasCustomer =
    customer && (customer.name || customer.phone || customer.address);
  const { data: shippingTypesRes } = useGetOrganizationShippingTypesQuery();
  const shippingTypes = shippingTypesRes?.data || [];
  const isInternal = method === "LOG_INT" || method === "shipping-carrier";
  const isExternal = method === "LOG_EXT";
  const { data: internalPartnersRes } = useGetInternalShippingPartnersQuery(
    undefined,
    { skip: !isInternal }
  );
  const { data: externalPartnersRes } = useGetExternalShippingPartnersQuery(
    undefined,
    { skip: !isExternal }
  );
  const partnerOptions = isInternal
    ? internalPartnersRes?.data || []
    : isExternal
      ? externalPartnersRes?.data || []
      : [];
  const { data: defaultNotesRes } = useGetCodesbyTypeQuery({
    type: "DEFAULT_NOTE",
  });
  const defaultNotes = defaultNotesRes?.data || [];

  const handleNoteChange = (value: string) => {
    if (value === "custom") {
      setShowCustomNoteInput(true);
      onChange({ note: customNote });
    } else {
      setShowCustomNoteInput(false);
      onChange({ note: value });
    }
  };

  const handleCustomNoteChange = (value: string) => {
    setCustomNote(value);
    onChange({ note: value });
  };

  // Check if current note is a custom note (not in default options)
  useEffect(() => {
    if (
      note &&
      !defaultNotes.some(
        (c: any) => (c.DisplayAs || c.Value || c.Name) === note
      )
    ) {
      setCustomNote(note);
      setShowCustomNoteInput(true);
    }
  }, [note, defaultNotes]);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label className="text-sm">Hình thức giao hàng</Label>
          <Select
            value={method}
            onValueChange={(v) => onChange({ method: v })}
            disabled={!hasCustomer && method !== "pickup"}
          >
            <SelectTrigger className="w-[100%]">
              <SelectValue placeholder="--Chọn--" />
            </SelectTrigger>
            <SelectContent>
              {shippingTypes.map((t) => (
                <SelectItem
                  key={t.id}
                  value={t.code}
                  disabled={!hasCustomer && t.code !== "LOG_PICKUP"}
                >
                  {t.displayAs || t.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!hasCustomer && method !== "pickup" && (
            <p className="text-xs text-amber-600 mt-1">
              Vui lòng thêm thông tin khách hàng để sử dụng dịch vụ giao hàng
            </p>
          )}
        </div>
        {!isPickup && (
          <div className="space-y-2">
            <Label className="text-sm">Chọn đối tác giao hàng</Label>
            <Select
              value={partner}
              onValueChange={(v) => onChange({ partner: v })}
            >
              <SelectTrigger className=" w-[100%]">
                <SelectValue placeholder="--Chọn--" />
              </SelectTrigger>
              <SelectContent>
                {partnerOptions.map((p: any) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {!isPickup && (
          <div className="space-y-2">
            <Label className="text-sm">Phí vận chuyển</Label>
            <CurrencyInput
              className="h-10"
              value={typeof fee === "string" ? parseInt(fee) || 0 : fee}
              onChange={(value) => onChange({ fee: value })}
              placeholder="Nhập số tiền vận chuyển"
            />
          </div>
        )}
        {!isPickup && (
          <div className="space-y-2">
            <Label className="text-sm">Ghi chú vận chuyển</Label>
            <Select
              value={showCustomNoteInput ? "custom" : note || undefined}
              onValueChange={handleNoteChange}
            >
              <SelectTrigger className=" w-[100%]">
                <SelectValue placeholder="--Chọn--" />
              </SelectTrigger>
              <SelectContent>
                {defaultNotes.map((c: any) => (
                  <SelectItem
                    key={c.Id}
                    value={c.DisplayAs || c.Value || c.Name}
                  >
                    {c.DisplayAs || c.Value || c.Name}
                  </SelectItem>
                ))}
                <SelectItem
                  value="custom"
                  className="font-medium text-blue-600 bg-blue-50 hover:bg-blue-100"
                >
                  Thêm ghi chú
                </SelectItem>
              </SelectContent>
            </Select>
            {showCustomNoteInput && (
              <Input
                className="h-10"
                placeholder="Nhập ghi chú tùy chỉnh"
                value={customNote}
                onChange={(e) => handleCustomNoteChange(e.target.value)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShippingControls;
