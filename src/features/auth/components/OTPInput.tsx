"use client";

import {
  useRef,
  forwardRef,
  useImperativeHandle,
  InputHTMLAttributes,
  useEffect,
} from "react";

export interface OTPInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  length?: number;
  name: string;
}

const OTPInput = forwardRef<HTMLInputElement, OTPInputProps>(
  (
    {
      value,
      onChange,
      onBlur,
      name,
      length = 6,
      disabled = false,
      autoFocus = true,
      hasError = false,
      ...rest
    },
    ref
  ) => {
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

    useImperativeHandle(
      ref,
      () => inputRefs.current[0] as HTMLInputElement,
      []
    );

    useEffect(() => {
      if (autoFocus) {
        inputRefs.current[0]?.focus();
      }
    }, [autoFocus]);

    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement>,
      index: number
    ) => {
      const val = e.target.value.replace(/\D/g, "");
      if (!val) return;

      if (index === value.length) {
        const newValue =
          value.substring(0, index) + val[0] + value.substring(index + 1);
        onChange(newValue);

        if (index < length - 1) {
          inputRefs.current[index + 1]?.focus();
        }
      }
    };

    const handleKeyDown = (
      e: React.KeyboardEvent<HTMLInputElement>,
      index: number
    ) => {
      if (e.key === "Backspace") {
        e.preventDefault();

        if (index !== value.length - 1) {
          inputRefs.current[value.length - 1]?.focus();
          return;
        }

        const newValue =
          value.substring(0, index) + "" + value.substring(index + 1);

        onChange(newValue);

        if (index > 0) {
          inputRefs.current[index - 1]?.focus();
        }
      }
    };

    return (
      <div className="flex gap-3 justify-center">
        {Array.from({ length }).map((_, i) => (
          <input
            key={i}
            ref={(el) => (inputRefs.current[i] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            disabled={disabled}
            value={value[i] ?? ""}
            onChange={(e) => handleChange(e, i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onBlur={onBlur}
            name={`${name}-${i}`}
            onMouseDown={(e) => {
              if (i > value.length) {
                e.preventDefault();
              }
            }}
            className={`w-12 h-12 text-2xl border rounded-lg text-center focus:ring-2 focus:outline-none
              ${hasError ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-green-700"}`}
            {...rest}
          />
        ))}
      </div>
    );
  }
);

OTPInput.displayName = "OTPInput";

export default OTPInput;
