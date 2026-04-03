"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Truck, Phone, MapPin } from "lucide-react";

type ShippingRecipientInfoProps = {
  customer?: { name?: string; phone?: string; address?: string } | null;
  value: {
    recipientName?: string;
    recipientPhone?: string;
    recipientAddress?: string;
  };
  onChange: (
    patch: Partial<{
      recipientName?: string;
      recipientPhone?: string;
      recipientAddress?: string;
    }>
  ) => void;
  readOnly?: boolean;
};

const ShippingRecipientInfo: React.FC<ShippingRecipientInfoProps> = ({
  customer,
  value,
  onChange,
  readOnly = false,
}) => {
  // Always show editable fields, but pre-populate with customer data if available
  const displayValue = {
    recipientName: value.recipientName || customer?.name || "",
    recipientPhone: value.recipientPhone || customer?.phone || "",
    recipientAddress: value.recipientAddress || customer?.address || "",
  };

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <Truck className="h-4 w-4 text-blue-600" />
          </div>
          <Input
            className="h-11 text-sm"
            placeholder="Tên người nhận"
            value={displayValue.recipientName}
            onChange={
              readOnly
                ? undefined
                : (e) => onChange({ recipientName: e.target.value })
            }
            readOnly={readOnly}
            disabled={readOnly}
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
            <Phone className="h-4 w-4 text-green-600" />
          </div>
          <Input
            className="h-11 text-sm"
            placeholder="Số điện thoại người nhận"
            value={displayValue.recipientPhone}
            onChange={
              readOnly
                ? undefined
                : (e) => onChange({ recipientPhone: e.target.value })
            }
            readOnly={readOnly}
            disabled={readOnly}
          />
        </div>
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 mt-1">
            <MapPin className="h-4 w-4 text-orange-600" />
          </div>
          <Input
            className="h-11 text-sm flex-1"
            placeholder="Địa chỉ người nhận"
            value={displayValue.recipientAddress}
            onChange={
              readOnly
                ? undefined
                : (e) => onChange({ recipientAddress: e.target.value })
            }
            readOnly={readOnly}
            disabled={readOnly}
          />
        </div>
      </div>
    </>
  );
};

export default ShippingRecipientInfo;
