"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import { FormCombobox } from "@/components/ui/combobox";

interface PricingSectionProps {
  isCombo?: boolean;
  priceType: "BT" | "AT";
  setPriceType: (type: "BT" | "AT") => void;
  taxRate: string;
  setTaxRate: (rate: string) => void;
  channelPrices: Record<string, number>;
  setChannelPrices: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  saleChannelOptions: Array<{
    label: string;
    value: string;
    code: string;
    displayAs: string;
  }>;
}

export function PricingSection({
  isCombo = false,
  priceType,
  setPriceType,
  taxRate,
  setTaxRate,
  channelPrices,
  setChannelPrices,
  saleChannelOptions,
}: PricingSectionProps) {
  const sectionTitle = isCombo ? "THÔNG TIN GIÁ GÓI SẢN PHẨM" : "THÔNG TIN GIÁ SẢN PHẨM";

  return (
    <div>
      <div className="bg-blue-50 p-3 rounded-t-lg">
        <h3 className="font-medium text-blue-900">
          {sectionTitle}
        </h3>
      </div>
      <div className="border rounded-b-lg p-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">
              {isCombo ? "Loại giá nhập" : "Loại giá nhập"}
            </Label>
            <FormCombobox
              value={priceType}
              onChange={(value) =>
                setPriceType(value as "BT" | "AT")
              }
              options={[
                { value: "AT", label: "Nhập giá đã bao gồm thuế" },
                { value: "BT", label: "Nhập giá chưa bao gồm thuế" },
              ]}
              placeholder="Chọn loại giá"
              searchPlaceholder="Tìm loại giá..."
              emptyMessage="Không có loại giá phù hợp"
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-sm font-medium">
              Thuế suất (%)
            </Label>
            <Input
              placeholder="Nhập thuế suất"
              className="mt-1"
              value={taxRate}
              onChange={(e) =>
                setTaxRate(e.target.value.replace(/[^0-9.]/g, ""))
              }
              inputMode="numeric"
              pattern="[0-9.]*"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {saleChannelOptions.map((channel) => (
            <div key={channel.code}>
              <Label className="text-sm font-medium">
                {channel.displayAs}{" "}
                {priceType === "BT"
                  ? "(Giá chưa bao gồm thuế)"
                  : "(Giá đã bao gồm thuế)"}
              </Label>
              <MoneyInput
                placeholder={`Nhập giá ${priceType === "BT" ? "chưa bao gồm thuế" : "đã bao gồm thuế"}`}
                className="mt-1"
                value={channelPrices[channel.code] || 0}
                onValueChange={(value) =>
                  setChannelPrices((prev) => ({
                    ...prev,
                    [channel.code]: value,
                  }))
                }
                allowZero={false}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
