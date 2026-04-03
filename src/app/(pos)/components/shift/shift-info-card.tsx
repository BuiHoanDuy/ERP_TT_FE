"use client";

import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { CollapsibleSection } from "./collapsible-section";
import { ShiftInfo, CashInfo } from "../../types";

interface ShiftInfoCardProps {
  title: string;
  shiftInfo: ShiftInfo;
  cashInfo?: CashInfo;
  note?: string;
  onNoteChange?: (note: string) => void;
  showCashInfo?: boolean;
  showNote?: boolean;
  isEditable?: boolean;
  difference?: number;
  className?: string;
}

export function ShiftInfoCard({
  title,
  shiftInfo,
  cashInfo,
  note = "",
  onNoteChange,
  showCashInfo = false,
  showNote = false,
  isEditable = false,
  difference,
  className,
}: ShiftInfoCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatDateTime = (date: string, time: string) => {
    return `${time} - ${date}`;
  };

  return (
    <div className={`space-y-3 ${className || ""}`}>
      {/* Employee Information */}
      <CollapsibleSection
        title={title}
        showSeparator={showCashInfo || showNote}
      >
        <div className="space-y-2">
          <div className="text-sm">
            <span className="font-medium text-muted-foreground">
              Nhân viên:
            </span>
            <span className="font-semibold ml-2">
              {shiftInfo.employee.name}
            </span>
          </div>

          <div className="text-sm">
            <span className="font-medium text-muted-foreground">
              Mã nhân viên:
            </span>
            <span className="font-semibold ml-2">
              {shiftInfo.employee.employeeId}
            </span>
          </div>

          <div className="text-sm">
            <span className="font-medium text-muted-foreground">Ca số:</span>
            <span className="font-semibold ml-2">{shiftInfo.shiftNumber}</span>
          </div>

          <div className="text-sm">
            <span className="font-medium text-muted-foreground">
              Giờ bắt đầu:
            </span>
            <span className="font-semibold ml-2">
              {formatDateTime(shiftInfo.startDate, shiftInfo.startTime)}
            </span>
          </div>

          <div className="text-sm">
            <span className="font-medium text-muted-foreground">
              Giờ kết thúc:
            </span>
            <span className="font-semibold ml-2">
              {shiftInfo.endTime && shiftInfo.endDate
                ? formatDateTime(shiftInfo.endDate, shiftInfo.endTime)
                : "Chưa xác định"}
            </span>
          </div>
        </div>
      </CollapsibleSection>

      {/* Cash Information */}
      {showCashInfo && cashInfo && (
        <CollapsibleSection
          title="TIỀN MẶT CUỐI CA TRƯỚC"
          showSeparator={showNote}
        >
          <div className="space-y-2">
            <div className="text-sm">
              <span className="font-medium text-muted-foreground">
                Tiền mặt cuối ca trước:
              </span>
              <span className="font-semibold ml-2">
                {formatCurrency(cashInfo.totalAmount)}
              </span>
            </div>

            {difference !== undefined && (
              <div className="text-sm">
                <span className="font-medium text-muted-foreground">
                  Chênh lệch:
                </span>
                <span
                  className={`font-semibold ml-2 ${difference === 0 ? "text-green-600" : "text-destructive"}`}
                >
                  {formatCurrency(difference)}
                </span>
              </div>
            )}
          </div>
        </CollapsibleSection>
      )}

      {/* Note Section */}
      {showNote && (
        <CollapsibleSection title="GHI CHÚ CA TRƯỚC">
          <Textarea
            value={note}
            onChange={(e) => onNoteChange?.(e.target.value)}
            placeholder="Viết ghi chú vào đây"
            disabled={!isEditable}
            className="min-h-[80px] resize-none"
          />
        </CollapsibleSection>
      )}
    </div>
  );
}
