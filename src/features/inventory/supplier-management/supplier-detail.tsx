"use client";

import React from "react";
import { Supplier, SupplierType } from "@/types/supplier";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { useGetSupplierTypeQuery } from "@/store/features/supplier/supplierApi";

interface DetailFieldProps {
  label: string;
  value: string | number | undefined;
  className?: string;
}

const DetailField: React.FC<DetailFieldProps> = ({
  label,
  value,
  className = "",
}) => (
  <div className={`flex items-center space-x-4 ${className}`}>
    <span className="text-sm font-medium text-gray-700 min-w-[140px]">
      {label}:
    </span>
    <span className="text-sm text-gray-900">{value || "N/A"}</span>
  </div>
);

interface SupplierDetailProps {
  supplier: Supplier;
  supplierDetail?: SupplierType;
  onBack: () => void;
}

export const SupplierDetail: React.FC<SupplierDetailProps> = ({
  supplier,
  supplierDetail: propSupplierDetail,
  onBack,
}) => {
  const { data: supplierTypesResponse } = useGetSupplierTypeQuery();

  const supplierDetail =
    propSupplierDetail ||
    supplierTypesResponse?.data?.find(
      (type) => type.Id === supplier.SupplierType
    );
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Chi tiết nhà cung cấp</h1>
        <Button type="submit" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Quay lại
        </Button>
      </div>
      <Card>
        <CardContent>
          {/* Single large form with 3x3 grid - horizontal label layout */}
          <div className="grid grid-cols-3 gap-6">
            {/* Row 1 */}
            <DetailField
              label="Mã nhà cung cấp"
              value={supplier.SupplierCode}
            />
            <DetailField label="Người liên hệ" value={supplier.ContactPerson} />
            <DetailField
              label="Nhóm nhà cung cấp"
              value={supplier.SupplierGroup}
            />

            {/* Row 2 */}
            <DetailField label="Mã số thuế" value={supplier.TaxCode} />
            <DetailField label="Số điện thoại" value={supplier.PhoneNumber} />
            <DetailField
              label="Loại nhà cung cấp"
              value={supplierDetail?.Title}
            />

            {/* Row 3 */}
            <DetailField
              label="Địa chỉ"
              value={supplier.Address}
              className="items-start"
            />
            <DetailField label="Email" value={supplier.Email} />
            <DetailField
              label="Hạn mức công nợ"
              value={supplier.DebtLimit?.toLocaleString()}
            />
          </div>

          {/* Notes section - separate with outline */}
          <div className="mt-6 p-4 border-2 border-gray-200 rounded-lg bg-gray-50">
            <div className="flex flex-col space-y-2">
              <span className="text-sm font-medium text-gray-700">
                Ghi chú:
              </span>
              <span className="text-sm text-gray-900">
                {supplier.Note || "N/A"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
