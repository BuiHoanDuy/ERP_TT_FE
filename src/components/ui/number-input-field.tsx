"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

interface NumberInputFieldProps<T> {
  name: keyof T;
  label: string;
  min?: number;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  suffix?: string;
}

export function NumberInputField<T>({
  name,
  label,
  min,
  required = false,
  disabled = false,
  className = "w-full h-10 border rounded p-2",
  onChange,
  suffix,
}: NumberInputFieldProps<T>) {
  const renderSuffix = () => {
    if (suffix === "PERCENT") return "%";
    if (suffix === "AMOUNT") return "VNĐ";
    return "";
  };

  return (
    <FormField
      name={name as string}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label} {required && <span className="text-red-500">*</span>}
          </FormLabel>
          <FormControl>
            <div className="relative">
              <Input
                {...field}
                type="number"
                disabled={disabled}
                className={className + (renderSuffix() ? " pr-12" : "")}
                min={min}
                value={field.value ?? ""}
                onChange={(e) => {
                  if (onChange) {
                    onChange(e);
                  } else {
                    const num = e.target.valueAsNumber;
                    field.onChange(isNaN(num) ? undefined : num);
                  }
                }}
              />
              {renderSuffix() && (
                <span className="absolute inset-y-0 right-3 flex items-center text-gray-500 text-sm">
                  {renderSuffix()}
                </span>
              )}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
