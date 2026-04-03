"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type MoneyInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "type" | "inputMode"
> & {
  value?: number | null;
  onValueChange?: (value: number) => void;
  allowZero?: boolean;
};

function formatVnd(value: number): string {
  try {
    return value.toLocaleString("vi-VN");
  } catch {
    return String(value);
  }
}

function parseDigits(text: string): number {
  const digits = text.replace(/\D+/g, "");
  const n = digits ? Number(digits) : 0;
  return n;
}

export const MoneyInput = React.forwardRef<HTMLInputElement, MoneyInputProps>(
  (
    { value = 0, onValueChange, className, allowZero = true, ...props },
    ref
  ) => {
    const [display, setDisplay] = React.useState<string>(formatVnd(value || 0));

    React.useEffect(() => {
      const safe = typeof value === "number" ? value : 0;
      setDisplay(formatVnd(safe));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const parsed = parseDigits(raw);
      if (!allowZero && parsed === 0) {
        setDisplay("");
      } else {
        setDisplay(formatVnd(parsed));
      }
      onValueChange?.(parsed);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      const parsed = parseDigits(e.target.value);
      setDisplay(parsed ? formatVnd(parsed) : allowZero ? "0" : "");
    };

    return (
      <Input
        ref={ref}
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        className={cn("[appearance:textfield]", className)}
        value={display}
        onChange={handleChange}
        onBlur={handleBlur}
        {...props}
      />
    );
  }
);

MoneyInput.displayName = "MoneyInput";

export default MoneyInput;
