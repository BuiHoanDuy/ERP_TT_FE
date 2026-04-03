"use client";

import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import dayjs from "dayjs";
import { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { startOfDay } from "date-fns";
import { useEffect, useState } from "react";

interface DateRangePickerProps {
  from?: Date;
  to?: Date;
  onFromChange: (date?: Date) => void;
  onToChange: (date?: Date) => void;
  onApply?: (from?: Date, to?: Date) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  popoverSide?: "top" | "bottom" | "left" | "right";
  showTime?: boolean;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  from,
  to,
  onFromChange,
  onToChange,
  onApply,
  placeholder = "Chọn khoảng thời gian",
  disabled = false,
  className,
  popoverSide,
  showTime = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [internalRange, setInternalRange] = useState<DateRange | undefined>({
    from: from || undefined,
    to: to || undefined,
  });

  useEffect(() => {
    setInternalRange({ from: from || undefined, to: to || undefined });
  }, [from, to]);

  const formatDateRange = () => {
    if (internalRange?.from && internalRange?.to) {
      return showTime
        ? `${dayjs(internalRange.from).format("HH:mm DD/MM/YYYY")} - ${dayjs(
            internalRange.to
          ).format("HH:mm DD/MM/YYYY")}`
        : `${dayjs(internalRange.from).format("DD/MM/YYYY")} - ${dayjs(
            internalRange.to
          ).format("DD/MM/YYYY")}`;
    }
    return "";
  };

  const handleApply = () => {
    if (!internalRange?.from || !internalRange?.to) return;
    if (dayjs(internalRange.to).isBefore(internalRange.from)) return;

    const from = startOfDay(internalRange.from);
    const to = startOfDay(internalRange.to);

    onFromChange(from);
    onToChange(to);

    if (onApply) onApply(from, to);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setInternalRange({ from, to });
    setIsOpen(false);
  };

  const handleTimeChange = (type: "from" | "to", value: string) => {
    if (!internalRange) return;
    const [hours, minutes] = value.split(":").map(Number);
    const dateToUpdate =
      type === "from" ? internalRange.from : internalRange.to;

    if (!dateToUpdate) return;

    const updated = dayjs(dateToUpdate)
      .set("hour", hours)
      .set("minute", minutes)
      .toDate();
    setInternalRange({
      ...internalRange,
      [type]: updated,
    });
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          className={cn(
            "w-[280px] h-8 leading-none py-0 justify-start text-left font-normal min-w-0",
            !internalRange?.from &&
              !internalRange?.to &&
              "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {formatDateRange() ? (
            <span className="truncate">{formatDateRange()}</span>
          ) : (
            <span className="truncate">{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-4 gap-6"
        align="start"
        side={popoverSide ?? "bottom"}
      >
        <div className="flex flex-col gap-4">
          <div className=" p-2">
            <Calendar
              mode="range"
              defaultMonth={internalRange?.from}
              selected={internalRange}
              onSelect={(range) => {
                setInternalRange(range);
                // Call change handlers immediately when dates are selected
                if (range?.from && range?.to) {
                  const from = startOfDay(range.from);
                  const to = startOfDay(range.to);
                  onFromChange(from);
                  onToChange(to);
                  if (onApply) onApply(from, to);
                }
              }}
              numberOfMonths={2}
            />
          </div>

          {showTime && (
            <div className="flex gap-4 items-center">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">Giờ bắt đầu</span>
                <input
                  type="time"
                  className="border rounded p-1 text-sm"
                  value={
                    internalRange?.from
                      ? dayjs(internalRange.from).format("HH:mm")
                      : ""
                  }
                  onChange={(e) => handleTimeChange("from", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">Giờ kết thúc</span>
                <input
                  type="time"
                  className="border rounded p-1 text-sm"
                  value={
                    internalRange?.to
                      ? dayjs(internalRange.to).format("HH:mm")
                      : ""
                  }
                  onChange={(e) => handleTimeChange("to", e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 mt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              className="cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              size="sm"
              onClick={handleApply}
              disabled={
                !internalRange?.from ||
                !internalRange?.to ||
                dayjs(internalRange.to).isBefore(internalRange.from)
              }
              className="cursor-pointer"
            >
              Áp dụng
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
