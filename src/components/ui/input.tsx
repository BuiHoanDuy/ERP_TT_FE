import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  numericOnly?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      error,
      numericOnly,
      onKeyDown,
      onBeforeInput,
      onPaste,
      onChange,
      inputMode,
      pattern,
      ...props
    },
    ref
  ) => {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (numericOnly) {
        const allowed = [
          "Backspace",
          "Delete",
          "Tab",
          "Escape",
          "Enter",
          "ArrowLeft",
          "ArrowRight",
          "Home",
          "End",
        ];
        if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) {
          // pass through
        } else if (!/^\d$/.test(e.key)) {
          e.preventDefault();
        }
      }
      onKeyDown?.(e);
    };

    const handleBeforeInput = (e: React.FormEvent<HTMLInputElement>) => {
      if (numericOnly) {
        const anyEvent = e as unknown as {
          data?: string;
          preventDefault: () => void;
        };
        if (anyEvent.data && /\D/.test(anyEvent.data)) {
          anyEvent.preventDefault();
        }
      }
      (
        onBeforeInput as unknown as
          | React.FormEventHandler<HTMLInputElement>
          | undefined
      )?.(e);
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      if (numericOnly) {
        const text = e.clipboardData.getData("text");
        const sanitized = text.replace(/\D+/g, "");
        e.preventDefault();
        const target = e.target as HTMLInputElement;
        const start = target.selectionStart ?? target.value.length;
        const end = target.selectionEnd ?? target.value.length;
        const newValue =
          target.value.slice(0, start) + sanitized + target.value.slice(end);
        target.value = newValue;
        try {
          const event = new Event("input", { bubbles: true });
          target.dispatchEvent(event);
        } catch {
          // no-op
        }
      }
      onPaste?.(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (numericOnly) {
        const sanitized = e.target.value.replace(/\D+/g, "");
        if (sanitized !== e.target.value) {
          e.target.value = sanitized;
        }
      }
      onChange?.(e);
    };

    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-destructive focus-visible:ring-destructive",
          className
        )}
        ref={ref}
        inputMode={numericOnly && !inputMode ? "numeric" : inputMode}
        pattern={numericOnly && !pattern ? "[0-9]*" : pattern}
        onKeyDown={handleKeyDown}
        onBeforeInput={
          handleBeforeInput as unknown as React.FormEventHandler<HTMLInputElement>
        }
        onPaste={handlePaste}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
