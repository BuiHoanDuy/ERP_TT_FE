"use client";

import React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";

interface SelectFieldProps<T> {
  name: string;
  label: string;
  required?: boolean;
  placeholder: string;
  data: T[];
  isLoading?: boolean;
  valueKey: keyof T;
  displayKey: keyof T;
  onSearch?: (searchTerm: string) => void;
  onValueChange?: (value: string, item?: T) => void;
  disabled?: boolean;

  // Mới: hiển thị hình ảnh / product code
  showThumbnail?: boolean;
  showProductCode?: boolean;
}

export function SelectField<T>({
  name,
  label,
  required = false,
  placeholder,
  data,
  isLoading = false,
  valueKey,
  displayKey,
  onSearch,
  onValueChange,
  disabled = false,
  showThumbnail = false,
  showProductCode = false,
}: SelectFieldProps<T>) {
  const debouncedSetSearch = useDebouncedCallback((value: string) => {
    if (onSearch) {
      onSearch(value);
    }
  }, 300);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedSetSearch(e.target.value);
  };

  return (
    <FormField
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label} {required && <span className="text-red-500">*</span>}
          </FormLabel>
          <FormControl>
            <Select
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                const selectedItem = data?.find(
                  (item) => String(item[valueKey]) === value
                );
                if (onValueChange && selectedItem) {
                  onValueChange(value, selectedItem);
                }
              }}
              disabled={disabled}
            >
              <SelectTrigger className="w-full h-10">
                <SelectValue placeholder={placeholder}>
                  {field.value
                    ? String(
                        data?.find(
                          (item: any) => String(item[valueKey]) === field.value
                        )?.[displayKey] ?? field.value
                      )
                    : placeholder}
                </SelectValue>
              </SelectTrigger>

              <SelectContent>
                {onSearch && (
                  <div className="p-2">
                    <Input
                      onChange={handleSearchChange}
                      placeholder="Tìm kiếm..."
                      className="w-full h-8 border rounded p-1 mb-2"
                    />
                  </div>
                )}
                {isLoading ? (
                  <div className="p-2 text-gray-500">Đang tải...</div>
                ) : data?.length ? (
                  data.map((item: any) => (
                    <SelectItem
                      key={String(item[valueKey])}
                      value={String(item[valueKey])}
                    >
                      {showThumbnail || showProductCode ? (
                        <div className="flex items-center gap-2">
                          {showThumbnail && (
                            <img
                              src={
                                "ThumbnailUrl" in item && item["ThumbnailUrl"]
                                  ? String(item["ThumbnailUrl"])
                                  : "/images/logo.png"
                              }
                              alt="thumbnail"
                              className="w-15 h-15 object-contain rounded"
                            />
                          )}

                          {showProductCode && (
                            <div className="flex flex-col">
                              <span className="text-sm font-medium">
                                {String(item[displayKey])}
                              </span>
                              {"ProductCode" in item && item["ProductCode"] ? (
                                <span className="text-xs text-gray-500">
                                  {String(item["ProductCode"])}
                                </span>
                              ) : null}
                            </div>
                          )}

                          {/* Nếu chỉ show tên thôi */}
                          {!showProductCode && !showThumbnail && (
                            <span className="text-sm font-medium">
                              {String(item[displayKey])}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm font-medium">
                          {String(item[displayKey])}
                        </span>
                      )}
                    </SelectItem>
                  ))
                ) : (
                  <div className="p-2 text-gray-500">
                    Không tìm thấy dữ liệu
                  </div>
                )}
              </SelectContent>
            </Select>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
