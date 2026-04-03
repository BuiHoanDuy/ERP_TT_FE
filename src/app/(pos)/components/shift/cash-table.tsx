"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Denomination } from "../../types";

interface CashTableProps {
  denominations: Denomination[];
  onQuantityChange: (value: number, quantity: number) => void;
  onNoteChange: (value: number, note: string) => void;
  onConfirm?: () => void;
  onEdit?: () => void;
  isEditable?: boolean;
  showActions?: boolean;
  isConfirmed?: boolean;
}

export function CashTable({
  denominations,
  onQuantityChange,
  onNoteChange,
  onConfirm,
  onEdit,
  isEditable = true,
  showActions = true,
  isConfirmed = false,
}: CashTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const totalAmount = denominations.reduce(
    (sum, denom) => sum + denom.total,
    0
  );

  return (
    <div className="space-y-4">
      {/* Table Container */}
      <div className="overflow-x-auto">
        <Table className="min-w-full border">
          <TableHeader>
            <TableRow className="bg-primary/50">
              <TableHead className="font-bold text-foreground text-center py-2 px-3 border-r">
                Mệnh giá
              </TableHead>
              <TableHead className="font-bold text-foreground text-center py-2 px-3 border-r">
                Số lượng
              </TableHead>
              <TableHead className="font-bold text-foreground text-center py-2 px-3 border-r">
                Tổng
              </TableHead>
              <TableHead className="font-bold text-foreground text-center py-2 px-3">
                Ghi chú
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {denominations.map((denom) => (
              <TableRow
                key={denom.value}
                className="hover:bg-primary/5 border-b"
              >
                <TableCell className="font-medium text-center py-2 px-3 border-r">
                  <div>{formatCurrency(denom.value)}</div>
                </TableCell>
                <TableCell className="text-center py-2 px-3 border-r">
                  <Input
                    type="number"
                    value={Number.isFinite(denom.quantity) ? denom.quantity : 0}
                    onChange={(e) => {
                      const value = e.target.value;
                      const quantity = value === "" ? 0 : parseInt(value, 10);
                      onQuantityChange(
                        denom.value,
                        isNaN(quantity) ? 0 : quantity
                      );
                    }}
                    disabled={!isEditable}
                    className="w-16 text-center text-sm"
                    placeholder="0"
                  />
                </TableCell>
                <TableCell className="font-medium text-center py-2 px-3 border-r">
                  <div
                    className={`${denom.total < 0 ? "text-destructive" : ""}`}
                  >
                    {formatCurrency(denom.total)}
                  </div>
                </TableCell>
                <TableCell className="py-2 px-3">
                  <Input
                    value={denom.note}
                    onChange={(e) => onNoteChange(denom.value, e.target.value)}
                    placeholder="Ghi chú"
                    disabled={!isEditable}
                    className="w-full text-sm"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Total Row */}
      <div className="flex justify-end">
        <div className="text-right">
          <div
            className={`text-sm font-semibold ${totalAmount < 0 ? "text-destructive" : ""}`}
          >
            Tổng: {formatCurrency(totalAmount)}
          </div>
          {totalAmount < 0 && (
            <div className="text-xs text-destructive mt-1">
              ⚠️ Tổng tiền âm - có thể do mất tiền
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {showActions && (
        <div className="flex gap-2 justify-end">
          {!isConfirmed ? (
            <Button
              variant="default"
              size="sm"
              onClick={onConfirm}
              className="text-xs px-3 py-1 cursor-pointer"
            >
              Xác nhận
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-primary text-xs font-medium">
                ✓ Đã xác nhận
              </span>
              <Button
                variant="default"
                size="sm"
                onClick={onEdit}
                className="text-xs px-3 py-1 cursor-pointer"
              >
                Chỉnh sửa
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
