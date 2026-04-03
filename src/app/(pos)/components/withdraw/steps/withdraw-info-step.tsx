"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useGetAllActiveEmployeesQuery } from "@/store/features/employees/employeeApi";
import type { BaseEmployee } from "@/types/employee";
import { FormCombobox, Option } from "@/components/ui/combobox";

interface WithdrawInfoStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: {
    recipient: string;
    managementCode: string;
    amount: number;
    notes: string;
  };
  onFormDataChange: (data: Partial<WithdrawInfoStepProps["formData"]>) => void;
}

export function WithdrawInfoStep({
  onNext,
  onBack,
  formData,
  onFormDataChange,
}: WithdrawInfoStepProps) {
  const { data, isLoading } = useGetAllActiveEmployeesQuery();
  const employees: BaseEmployee[] = data?.data ?? [];
  const options: Option[] = employees.map((e) => ({
    value: e.id,
    label: `${e.fullName} (${e.employeeCode})`,
  }));

  const handleRecipientChange = (id: string) => {
    const selected = employees.find((e) => e.id === id);
    if (selected) {
      onFormDataChange({
        recipient: selected.fullName,
        managementCode: selected.employeeCode,
      });
    } else {
      onFormDataChange({ recipient: "", managementCode: "" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Row: Recipient + Management Code */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="recipient" className="text-sm font-medium">
            Người nhận:
          </Label>
          <FormCombobox
            value={
              employees.find((e) => e.employeeCode === formData.managementCode)
                ?.id || ""
            }
            onChange={(val) => handleRecipientChange(String(val))}
            options={options}
            placeholder={isLoading ? "Đang tải..." : "Chọn người nhận tiền"}
            disabled={isLoading}
          />
        </div>

        {/* Management Code */}
        <div className="space-y-2">
          <Label htmlFor="managementCode" className="text-sm font-medium">
            Mã quản lý:
          </Label>
          <Input
            id="managementCode"
            placeholder="Mã quản lý sẽ tự động điền"
            value={formData.managementCode}
            readOnly
            disabled
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex items-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Quay lại
        </Button>
        <Button
          onClick={onNext}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
        >
          Tiếp theo
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
}
