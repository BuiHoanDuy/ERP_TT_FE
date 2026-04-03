"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormCombobox } from "@/components/ui/combobox";
import { Plus } from "lucide-react";
import { Controller, UseFormReturn, useFieldArray } from "react-hook-form";

interface AttributesSectionProps {
  form: UseFormReturn<any>;
  attributeOptionsAll: Array<{ label: string; value: string }>;
  loadingAttr: boolean;
}

export function AttributesSection({
  form,
  attributeOptionsAll,
  loadingAttr,
}: AttributesSectionProps) {
  const { control, watch } = form;
  
  const {
    fields: attributeFields,
    append,
    remove,
  } = useFieldArray({
    control,
    name: "attributes",
  });

  const addAttributeRow = () => {
    // Check if this is combo or regular product based on the attribute structure
    const isCombo = watch("attributes")?.[0]?.hasOwnProperty("attribute");
    append(isCombo ? { attribute: "", value: "" } : { attributeId: "", value: "" });
  };

  const removeAttributeRow = (index: number) => {
    remove(index);
  };

  return (
    <div>
      <div className="flex items-center justify-between bg-blue-50 p-3 rounded-t-lg">
        <h3 className="font-medium text-blue-900">
          THÔNG SỐ KỸ THUẬT KHÁC
        </h3>
        <Button
          size="sm"
          variant="outline"
          onClick={addAttributeRow}
          className="cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm thông số kỹ thuật
        </Button>
      </div>
      <div className="border rounded-b-lg p-4 space-y-4">
        {attributeFields.map((row, idx) => {
          const isCombo = watch("attributes")?.[0]?.hasOwnProperty("attribute");
          const attributeFieldName = isCombo ? "attribute" : "attributeId";
          
          const selectedOtherIds = new Set(
            (watch("attributes") || [])
              .filter((_: any, i: number) => i !== idx)
              .map((a: any) => a[attributeFieldName])
              .filter(Boolean)
          );
          const optionsForRow = attributeOptionsAll.filter(
            (opt) => !selectedOtherIds.has(opt.value)
          );
          
          return (
            <div
              key={idx}
              className="grid grid-cols-2 gap-4 items-start"
            >
              <div>
                <Label className="text-sm font-medium">
                  Thông tin thuộc tính sản phẩm
                </Label>
                <Controller
                  control={control}
                  name={`attributes.${idx}.${attributeFieldName}`}
                  render={({ field }) => (
                    <FormCombobox
                      value={field.value}
                      onChange={(v) =>
                        field.onChange(
                          Array.isArray(v) ? v[0] : (v as string)
                        )
                      }
                      options={optionsForRow}
                      placeholder={
                        loadingAttr
                          ? "Đang tải..."
                          : "Chọn thuộc tính sản phẩm"
                      }
                      searchPlaceholder="Tìm thuộc tính..."
                      emptyMessage="Không có thuộc tính phù hợp"
                      disabled={loadingAttr}
                      className="mt-1 w-full"
                    />
                  )}
                />
              </div>
              <div>
                <Label className="text-sm font-medium">
                  Giá trị thuộc tính
                </Label>
                <Input
                  placeholder="Nhập giá trị thuộc tính"
                  className="mt-1"
                  maxLength={100}
                  {...form.register(`attributes.${idx}.value` as const)}
                />
              </div>
              <div className="col-span-2 flex justify-end">
                {attributeFields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => removeAttributeRow(idx)}
                  >
                    Xoá dòng
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
