"use client";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Percent, CheckCircle2, Info, Ticket, Gift } from "lucide-react";
import type { PosVoucher } from "@/app/(pos)/types/voucher";

export default function VoucherItem({
  voucher,
  selected,
  onSelect,
}: {
  voucher: PosVoucher;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const formatDate = (iso: string) => new Date(iso).toLocaleDateString("vi-VN");

  return (
    <div
      className={`flex items-center gap-4 px-4 py-3 cursor-pointer transition-all duration-200 ${
        selected
          ? "bg-primary/10 border-l-4 border-l-primary shadow-sm ring-1 ring-primary/20"
          : "hover:bg-gray-50 border-l-4 border-l-transparent hover:border-l-gray-300"
      }`}
      onClick={() => onSelect(voucher.id)}
    >
      {/* icon */}
      <div className="h-12 w-12 flex items-center justify-center rounded-md bg-gradient-to-br from-primary/10 to-primary/20">
        {voucher.discountType === "FIXED_AMOUNT" ? (
          <Gift className="h-6 w-6 text-primary" />
        ) : (
          <Ticket className="h-6 w-6 text-primary" />
        )}
      </div>
      {/* content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="bg-primary/15 text-primary border border-primary/30 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase shadow-sm"
          >
            {voucher.code}
          </Badge>
          <span className="truncate font-medium">{voucher.name}</span>
          {selected && <CheckCircle2 className="ml-1 h-4 w-4 text-primary" />}
        </div>
        <div
          className={`mt-1 text-xs ${selected ? "text-primary font-medium" : "text-muted-foreground"}`}
        >
          Cho đơn hàng từ {voucher.minOrderValue.toLocaleString("vi-VN")} ₫
        </div>
        <div
          className={`mt-1 flex items-center gap-1 text-[11px] ${selected ? "text-primary/80" : "text-muted-foreground"}`}
        >
          <Info className={`h-3.5 w-3.5 ${selected ? "text-primary" : ""}`} />{" "}
          Hiệu lực: {formatDate(voucher.validFrom)} –{" "}
          {formatDate(voucher.validTo)}
        </div>
      </div>
      {/* value */}
      <div
        className={`text-right whitespace-nowrap flex items-center gap-1 ${
          selected
            ? "text-primary text-base md:text-lg font-bold"
            : "text-emerald-700 text-sm font-semibold"
        }`}
      >
        {voucher.discountType === "FIXED_AMOUNT" ? (
          <span>{voucher.discountValue.toLocaleString("vi-VN")} ₫</span>
        ) : (
          <>
            <Percent className="h-4 w-4" /> {voucher.discountValue}%
          </>
        )}
      </div>
    </div>
  );
}
