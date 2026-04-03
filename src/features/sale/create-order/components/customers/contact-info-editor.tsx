"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Phone, Mail, MapPin } from "lucide-react";

export type ContactForm = {
  phoneNumber: string;
  email: string;
  address: string;
};

type ContactInfoEditorProps = {
  value: ContactForm;
  isEditing: boolean;
  onChange: (patch: Partial<ContactForm>) => void;
  onSave: () => void;
  onCancel: () => void;
  display?: { phoneNumber?: string; email?: string; address?: string };
};

const ContactInfoEditor: React.FC<ContactInfoEditorProps> = ({
  value,
  isEditing,
  onChange,
  onSave,
  onCancel,
  display,
}) => {
  return (
    <div>
      <div className="text-sm font-semibold text-gray-800 mb-3">LIÊN HỆ</div>
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Phone className="h-4 w-4 text-gray-500" />
          {isEditing ? (
            <Input
              value={value.phoneNumber}
              onChange={(e) => onChange({ phoneNumber: e.target.value })}
              className="h-8"
              placeholder="Số điện thoại"
            />
          ) : (
            <span>{display?.phoneNumber || "-"}</span>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Mail className="h-4 w-4 text-gray-500" />
          {isEditing ? (
            <Input
              value={value.email}
              onChange={(e) => onChange({ email: e.target.value })}
              className="h-8"
              placeholder="Email"
            />
          ) : (
            <span>{display?.email || "-"}</span>
          )}
        </div>
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
          {isEditing ? (
            <Input
              value={value.address}
              onChange={(e) => onChange({ address: e.target.value })}
              className="h-8"
              placeholder="Địa chỉ"
            />
          ) : (
            <span className="break-words">{display?.address || "-"}</span>
          )}
        </div>
      </div>
      {isEditing ? (
        <div className="flex gap-2 mt-2">
          <Button size="sm" onClick={onSave}>
            Lưu
          </Button>
          <Button size="sm" variant="outline" onClick={onCancel}>
            Hủy
          </Button>
        </div>
      ) : null}
    </div>
  );
};

export default ContactInfoEditor;
