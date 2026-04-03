"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building, User, MapPin } from "lucide-react";

export type CompanyForm = {
  company: string;
  position: string;
  companyAddress: string;
};

type CompanyInfoEditorProps = {
  value: CompanyForm;
  isEditing: boolean;
  onChange: (patch: Partial<CompanyForm>) => void;
  onSave: () => void;
  onCancel: () => void;
  display?: { company?: string; position?: string; companyAddress?: string };
};

const CompanyInfoEditor: React.FC<CompanyInfoEditorProps> = ({
  value,
  isEditing,
  onChange,
  onSave,
  onCancel,
  display,
}) => {
  return (
    <div>
      <div className="text-sm font-semibold text-gray-800 mb-3">
        THÔNG TIN CÔNG TY
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Building className="h-4 w-4 text-gray-500" />
          {isEditing ? (
            <Input
              value={value.company}
              onChange={(e) => onChange({ company: e.target.value })}
              className="h-8"
              placeholder="Công ty"
            />
          ) : (
            <span>{display?.company || "-"}</span>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <User className="h-4 w-4 text-gray-500" />
          {isEditing ? (
            <Input
              value={value.position}
              onChange={(e) => onChange({ position: e.target.value })}
              className="h-8"
              placeholder="Chức vụ"
            />
          ) : (
            <span>{display?.position || "-"}</span>
          )}
        </div>
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
          {isEditing ? (
            <Input
              value={value.companyAddress}
              onChange={(e) => onChange({ companyAddress: e.target.value })}
              className="h-8"
              placeholder="Địa chỉ công ty"
            />
          ) : (
            <span>{display?.companyAddress || "-"}</span>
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

export default CompanyInfoEditor;
