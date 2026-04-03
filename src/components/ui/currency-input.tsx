"use client";

import React, { forwardRef, useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface CurrencyInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "value"
  > {
  value?: number;
  onChange?: (value: number) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  (
    {
      value,
      onChange,
      placeholder = "Nhập số tiền",
      disabled,
      className,
      ...props
    },
    ref
  ) => {
    const [displayValue, setDisplayValue] = useState("");

    // Format number to Vietnamese currency format (e.g., 100000 -> "100.000")
    const formatToVND = (num: number): string => {
      if (isNaN(num) || num === null || num === undefined) return "";
      return Math.floor(num).toLocaleString("vi-VN");
    };

    // Update display value when value prop changes
    useEffect(() => {
      if (value !== undefined && value !== null) {
        setDisplayValue(formatToVND(value));
      } else {
        setDisplayValue("");
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;

      // Allow only digits and dots
      const cleaned = inputValue.replace(/[^\d]/g, "");

      if (cleaned === "") {
        setDisplayValue("");
        onChange?.(0);
        return;
      }

      const numericValue = parseInt(cleaned, 10);
      if (!isNaN(numericValue)) {
        setDisplayValue(formatToVND(numericValue));
        onChange?.(numericValue);
      }
    };

    const handleBlur = () => {
      // Ensure the display value is properly formatted on blur
      if (value !== undefined && value !== null) {
        setDisplayValue(formatToVND(value));
      }
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      // Select all text when focused for easy editing
      e.target.select();
    };

    return (
      <Input
        ref={ref}
        type="text"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        placeholder={placeholder}
        disabled={disabled}
        className={cn("text-right", className)}
        {...props}
      />
    );
  }
);

CurrencyInput.displayName = "CurrencyInput";

export { CurrencyInput };
