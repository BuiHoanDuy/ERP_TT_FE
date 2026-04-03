"use client";

import React, { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Gift } from "lucide-react";

type Voucher = any;

type VoucherModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vouchers: Voucher[];
  onApply: (voucher: Voucher | null) => void;
  selectedVoucher?: Voucher | null;
  orderSubtotal?: number;
};

const VoucherModal: React.FC<VoucherModalProps> = ({
  open,
  onOpenChange,
  vouchers,
  onApply,
  selectedVoucher,
  orderSubtotal = 0,
}) => {
  const computeVoucherDiscount = (v: any, subtotal: number) => {
    if (!v) return 0;
    const minOrderValue = Number(v.minOrderValue || 0);
    const value = Number(v.discountValue || 0);
    const type = String(v.discountType || "").toUpperCase();
    if (subtotal < minOrderValue || value <= 0) return 0;
    if (type === "FIXED_AMOUNT") return Math.min(value, subtotal);
    if (type === "PERCENTAGE") return Math.floor((subtotal * value) / 100);
    return 0;
  };

  const enrichedVouchers = useMemo(() => {
    const list = (vouchers || []).map((v: any) => {
      const minOrderValue = Number(v.minOrderValue || 0);
      const discountAmount = computeVoucherDiscount(v, orderSubtotal);
      const eligible =
        orderSubtotal >= minOrderValue &&
        Number(v.discountValue || 0) > 0 &&
        discountAmount > 0;
      return { ...v, __eligible: eligible, __discountAmount: discountAmount };
    });
    // sort eligible first, then by discount desc, then by soonest expiry
    return list.sort((a: any, b: any) => {
      if (a.__eligible !== b.__eligible) return a.__eligible ? -1 : 1;
      if (b.__discountAmount !== a.__discountAmount)
        return b.__discountAmount - a.__discountAmount;
      const aDate = a.validTo ? new Date(a.validTo).getTime() : Infinity;
      const bDate = b.validTo ? new Date(b.validTo).getTime() : Infinity;
      return aDate - bDate;
    });
  }, [vouchers, orderSubtotal]);

  const bestVoucherId = useMemo(() => {
    const best = enrichedVouchers.find((v: any) => v.__eligible);
    return best ? best.id : undefined;
  }, [enrichedVouchers]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Giảm giá đơn hàng
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input placeholder="Nhập mã giảm giá" className="pl-10" />
            <Button
              className="absolute right-1 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700"
              size="sm"
            >
              Tìm
            </Button>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {enrichedVouchers.map((v: any) => {
              const label =
                v.discountType === "PERCENTAGE"
                  ? `Giảm ${v.discountValue}%`
                  : `Giảm ${Number(v.discountValue).toLocaleString()}đ`;
              const date = v.validTo ? new Date(v.validTo) : undefined;
              const isSelected =
                !!selectedVoucher &&
                (selectedVoucher.id === v.id ||
                  selectedVoucher.code === v.code);
              const isEligible = !!v.__eligible;
              const amount = Number(v.__discountAmount || 0);
              const isBest = isEligible && v.id === bestVoucherId;
              return (
                <div
                  key={v.id}
                  className={`flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 ${isSelected ? "border-blue-500 bg-blue-50" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Gift className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <div className="font-medium text-sm flex items-center gap-2">
                        <span>
                          {v.code} - {label}
                        </span>
                        {isBest && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold">
                            Tốt nhất
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {v.description}
                      </div>
                      {typeof v.minOrderValue !== "undefined" && (
                        <div
                          className={`text-xs ${isEligible ? "text-gray-500" : "text-red-600"}`}
                        >
                          Đơn tối thiểu:{" "}
                          {Number(v.minOrderValue || 0).toLocaleString()}đ
                          {!isEligible && orderSubtotal > 0 && (
                            <>
                              {" "}
                              - đơn hiện tại:{" "}
                              {Number(orderSubtotal || 0).toLocaleString()}đ
                            </>
                          )}
                        </div>
                      )}
                      {isEligible && (
                        <div className="text-xs text-green-700">
                          Giảm áp dụng: -{amount.toLocaleString()}đ
                        </div>
                      )}
                      <div className="text-xs text-gray-500">
                        HSD: {date ? date.toLocaleDateString() : "--"}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => onApply(v)}
                    disabled={!isEligible}
                  >
                    {isSelected ? "Đang chọn" : "Áp dụng"}
                  </Button>
                </div>
              );
            })}
            {vouchers.length === 0 && (
              <div className="text-sm text-muted-foreground">
                Không có voucher khả dụng
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Thoát
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VoucherModal;
