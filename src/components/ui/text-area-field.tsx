"use client";

import React from "react";
import { Textarea } from "@/components/ui/textarea";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

interface TextareaFieldProps<T> {
  name: keyof T;
  label: string;
  placeholder: string;
  required?: boolean;
  className?: string;
  numOfLines?: number;
}

export function TextareaField<T>({
  name,
  label,
  placeholder,
  required = false,
  className = "w-full h-20 border rounded p-2",
  numOfLines = 3,
}: TextareaFieldProps<T>) {
  return (
    <FormField
      name={name as string}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label} {required && <span className="text-red-500">*</span>}
          </FormLabel>
          <FormControl>
            <Textarea
              {...field}
              rows={numOfLines}
              className={className}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
