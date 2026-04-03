"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Package, X, Phone, Mail, MapPin, Building, User } from "lucide-react";

type ContactForm = { phoneNumber: string; email: string; address: string };
type CompanyForm = {
  company: string;
  position: string;
  companyAddress: string;
};

type CustomerDetailsPanelProps = {
  customer: any | null;
  isEditingContact: boolean;
  isEditingCompany: boolean;
  contactForm: ContactForm;
  companyForm: CompanyForm;
  onStartEditContact: () => void;
  onStartEditCompany: () => void;
  onSaveEditContact: () => void;
  onSaveEditCompany: () => void;
  onCancelEditContact: () => void;
  onCancelEditCompany: () => void;
  onChangeContact: (patch: Partial<ContactForm>) => void;
  onChangeCompany: (patch: Partial<CompanyForm>) => void;
  onClearCustomer: () => void;
};

const CustomerDetailsPanel: React.FC<CustomerDetailsPanelProps> = ({
  customer,
  isEditingContact,
  isEditingCompany,
  contactForm,
  companyForm,
  onStartEditContact,
  onStartEditCompany,
  onSaveEditContact,
  onSaveEditCompany,
  onCancelEditContact,
  onCancelEditCompany,
  onChangeContact,
  onChangeCompany,
  onClearCustomer,
}) => {
  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Package className="h-8 w-8 text-gray-400" />
        </div>
        <p className="text-gray-500 text-sm">Chưa có thông tin khách hàng</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_auto]">
      <div className="md:col-span-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="link"
            className="p-0 h-auto text-blue-600 font-semibold"
          >
            {customer.name}
          </Button>
          <span className="text-xs font-medium text-gray-600 uppercase">
            {customer.rank ? `- ${customer.rank}` : ""}
          </span>
        </div>
        <Button variant="ghost" size="sm" onClick={onClearCustomer}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-6">
        <div>
          <div className="text-sm font-semibold text-gray-800 mb-3">
            LIÊN HỆ
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-gray-500" />
              {isEditingContact ? (
                <Input
                  value={contactForm.phoneNumber}
                  onChange={(e) =>
                    onChangeContact({ phoneNumber: e.target.value })
                  }
                  className="h-8"
                  placeholder="Số điện thoại"
                />
              ) : (
                <span>{customer.phoneNumber}</span>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-gray-500" />
              {isEditingContact ? (
                <Input
                  value={contactForm.email}
                  onChange={(e) => onChangeContact({ email: e.target.value })}
                  className="h-8"
                  placeholder="Email"
                />
              ) : (
                <span>{customer.email || "-"}</span>
              )}
            </div>
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
              {isEditingContact ? (
                <Input
                  value={contactForm.address}
                  onChange={(e) => onChangeContact({ address: e.target.value })}
                  className="h-8"
                  placeholder="Địa chỉ"
                />
              ) : (
                <span className="break-words">{customer.address || "-"}</span>
              )}
            </div>
          </div>
          {isEditingContact ? (
            <div className="flex gap-2 mt-2">
              <Button size="sm" onClick={onSaveEditContact}>
                Lưu
              </Button>
              <Button size="sm" variant="outline" onClick={onCancelEditContact}>
                Hủy
              </Button>
            </div>
          ) : (
            <Button
              variant="link"
              className="px-0 h-auto text-primary mt-2 cursor-pointer"
              onClick={onStartEditContact}
            >
              Thay đổi
            </Button>
          )}
        </div>

        <div>
          <div className="text-sm font-semibold text-gray-800 mb-3">
            THÔNG TIN CÔNG TY
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Building className="h-4 w-4 text-gray-500" />
              {isEditingCompany ? (
                <Input
                  value={companyForm.company}
                  onChange={(e) => onChangeCompany({ company: e.target.value })}
                  className="h-8"
                  placeholder="Công ty"
                />
              ) : (
                <span>{customer.company || "-"}</span>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-gray-500" />
              {isEditingCompany ? (
                <Input
                  value={companyForm.position}
                  onChange={(e) =>
                    onChangeCompany({ position: e.target.value })
                  }
                  className="h-8"
                  placeholder="Chức vụ"
                />
              ) : (
                <span>{customer.position || "-"}</span>
              )}
            </div>
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
              {isEditingCompany ? (
                <Input
                  value={companyForm.companyAddress}
                  onChange={(e) =>
                    onChangeCompany({ companyAddress: e.target.value })
                  }
                  className="h-8"
                  placeholder="Địa chỉ công ty"
                />
              ) : (
                <span>{customer.companyAddress || "-"}</span>
              )}
            </div>
          </div>
          {isEditingCompany ? (
            <div className="flex gap-2 mt-2">
              <Button size="sm" onClick={onSaveEditCompany}>
                Lưu
              </Button>
              <Button size="sm" variant="outline" onClick={onCancelEditCompany}>
                Hủy
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between mt-2">
              {!customer.company ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">
                    chưa có thông tin công ty
                  </span>
                  <Button
                    variant="link"
                    className="px-0 h-auto text-primary cursor-pointer"
                    onClick={onStartEditCompany}
                  >
                    bổ sung thông tin công ty
                  </Button>
                </div>
              ) : (
                <Button
                  variant="default"
                  className="px-0 h-auto text-primary cursor-pointer"
                  onClick={onStartEditCompany}
                >
                  Thay đổi
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="md:justify-self-end md:self-center w-[320px]">
        <div className="rounded-lg border border-gray-300 border-dotted  p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-gray-600">Nợ phải thu</span>
              <span className="text-[13px] font-medium tabular-nums text-red-500">
                {customer?.loyaltyPoints?.debt ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-gray-600">Điểm tích luỹ</span>
              <span className="text-[13px] font-medium tabular-nums">
                {customer?.loyaltyPoints?.loyaltyPoints ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-gray-600">
                Tổng chi tiêu (x đơn)
              </span>
              <span className="text-[13px] font-medium tabular-nums">
                {customer?.loyaltyPoints?.totalSpent ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-gray-600">
                Trả hàng (x đơn)
              </span>
              <span className="text-[13px] font-medium tabular-nums">
                {customer?.loyaltyPoints?.returnCount ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-gray-600">
                Giao hàng thất bại (x đơn)
              </span>
              <span className="text-[13px] font-medium tabular-nums">
                {customer?.loyaltyPoints?.failedDeliveries ?? 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailsPanel;
