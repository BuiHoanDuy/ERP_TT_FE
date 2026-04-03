"use client";

import * as React from "react";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export type Option = {
  value: string;
  label: string;
  disabled?: boolean;
};

interface FormComboboxProps {
  value: string | string[];
  onChange: (value: string | string[]) => void;
  options: Option[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  multiple?: boolean;
  displaySelectedAsCount?: boolean;
  className?: string;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

export function FormCombobox({
  value,
  onChange,
  options,
  placeholder = "Chọn...",
  searchPlaceholder = "Tìm kiếm...",
  emptyMessage = "Không tìm thấy.",
  disabled = false,
  multiple = false,
  displaySelectedAsCount = true,
  className,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
}: FormComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedValues = React.useMemo<string[]>(
    () => (Array.isArray(value) ? value : value ? [value] : []),
    [value]
  );

  const isSelected = React.useCallback(
    (val: string) => selectedValues.includes(val),
    [selectedValues]
  );

  const toggleValue = React.useCallback(
    (val: string) => {
      if (!multiple) {
        onChange(val);
        setOpen(false);
        return;
      }
      const next = isSelected(val)
        ? selectedValues.filter((v) => v !== val)
        : [...selectedValues, val];
      onChange(next);
    },
    [multiple, isSelected, selectedValues, onChange]
  );

  const buttonLabel = React.useMemo(() => {
    if (multiple) {
      if (selectedValues.length === 0) return placeholder;
      if (displaySelectedAsCount) return `${selectedValues.length} đã chọn`;
      const labels = options
        .filter((o) => selectedValues.includes(o.value))
        .map((o) => o.label);
      return labels.join(", ");
    }
    if (!selectedValues[0]) return placeholder;
    return (
      options.find((o) => o.value === selectedValues[0])?.label ?? placeholder
    );
  }, [multiple, selectedValues, options, placeholder, displaySelectedAsCount]);

  const isPlaceholderShown = React.useMemo(() => {
    if (multiple) return selectedValues.length === 0;
    return !selectedValues[0];
  }, [multiple, selectedValues]);

  const handleScroll = React.useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      if (
        scrollTop + clientHeight >= scrollHeight - 5 &&
        hasMore &&
        onLoadMore &&
        !isLoadingMore
      ) {
        onLoadMore();
      }
    },
    [hasMore, onLoadMore, isLoadingMore]
  );

  return (
    <Popover open={open} onOpenChange={(next) => !disabled && setOpen(next)}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "w-full h-10 justify-between font-normal text-left",
            disabled && "opacity-60 cursor-not-allowed",
            className
          )}
        >
          <span
            className={cn(
              "truncate w-full max-w-[400px] text-left",
              isPlaceholderShown && "text-muted-foreground"
            )}
            title={!isPlaceholderShown ? buttonLabel : undefined}
          >
            {buttonLabel}
          </span>
          <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0 overflow-visible"
        onWheel={(e) => e.stopPropagation()}
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList
            className="max-h-[240px] overflow-y-auto"
            onWheelCapture={(e) => e.stopPropagation()}
            onScroll={handleScroll}
          >
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {options.map((opt, index) => (
                <CommandItem
                  key={`${opt.value}-${index}`}
                  value={opt.label}
                  onSelect={() => !opt.disabled && toggleValue(opt.value)}
                  className={cn(
                    "font-normal justify-start text-left cursor-pointer",
                    opt.disabled && "opacity-50 cursor-not-allowed"
                  )}
                  disabled={opt.disabled}
                  title={opt.label}
                >
                  <CheckIcon
                    className={cn(
                      "mr-2 h-4 w-4",
                      isSelected(opt.value) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span className="truncate max-w-[420px]" title={opt.label}>
                    {opt.label}
                  </span>
                </CommandItem>
              ))}
              {isLoadingMore && (
                <CommandItem disabled className="justify-center text-center">
                  <div className="flex items-center justify-center w-full py-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                    <span className="text-sm text-gray-500">
                      Đang tải thêm...
                    </span>
                  </div>
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
