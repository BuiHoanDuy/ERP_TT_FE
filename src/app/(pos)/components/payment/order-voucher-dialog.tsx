"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Ticket } from "lucide-react";
import VoucherSearch from "./order-voucher/voucher-search";
import VoucherActions from "./order-voucher/voucher-actions";
import { useApplicableVouchers } from "../../hooks/voucher/use-applicable-vouchers";
import { PosVoucher } from "../../types/voucher";
import VoucherItem from "./order-voucher/voucher-item";
interface OrderDiscountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyDiscount: (discount: PosVoucher) => void;
  currentOrderTotal: number;
  currentVoucherId?: string;
}

export default function OrderDiscountDialog({
  open,
  onOpenChange,
  onApplyDiscount,
  currentOrderTotal,
  currentVoucherId,
}: OrderDiscountDialogProps) {
  const {
    isLoading,
    vouchers,
    selectedId,
    setSelectedId,
    query,
    setQuery,
    total,
    canLoadMore,
    loadMore,
  } = useApplicableVouchers(currentOrderTotal, open);

  React.useEffect(() => {
    if (!open) return;
    if (currentVoucherId && vouchers.length > 0) {
      const currentVoucher = vouchers.find((v) => v.id === currentVoucherId);
      if (currentVoucher) {
        setSelectedId(currentVoucherId);
      }
    }
  }, [open, vouchers.length, currentVoucherId, vouchers, setSelectedId]);

  const handleApplyDiscount = () => {
    if (selectedId) {
      const v = vouchers.find((x) => x.id === selectedId);
      if (!v) return;
      const mapped: PosVoucher = {
        code: v.code,
        name: v.name,
        discountType:
          v.discountType === "FIXED_AMOUNT" ? "FIXED_AMOUNT" : "PERCENTAGE",
        discountValue: v.discountValue,
        minOrderValue: v.minOrderValue,
        validFrom: v.validFrom,
        validTo: v.validTo,
        status: v.status,
        maxUsage: v.maxUsage,
        forCustomerIds: v.forCustomerIds,
        voucherType: v.voucherType,
        id: v.id,
      } as any;
      onApplyDiscount(mapped);
      onOpenChange(false);
      setSelectedId(null);
      setQuery("");
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    setSelectedId(null);
    setQuery("");
  };

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleApplyDiscount();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, selectedId, vouchers]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden max-h-[85vh] flex flex-col">
        <DialogHeader className="px-4 pt-4 pb-2 flex-shrink-0">
          <DialogTitle className="text-lg font-semibold">
            Giảm giá đơn hàng
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 flex flex-col p-4 space-y-4 min-h-0">
          <VoucherSearch searchQuery={query} onSearchChange={setQuery} />

          <div className="rounded-xl border bg-white relative flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="sticky top-0 z-10 flex items-center justify-between bg-primary/10 px-4 py-3 flex-shrink-0 rounded-t-xl">
              <div className="flex items-center gap-2 font-medium text-primary">
                <Ticket className="h-4 w-4 text-primary" />
                Voucher khả dụng
              </div>
              <div className="text-xs text-muted-foreground">
                {typeof total === "number" && total > 0
                  ? total
                  : vouchers.length}{" "}
                voucher
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="divide-y">
                {isLoading && (
                  <div className="space-y-3 p-4">
                    {[...Array(3)].map((_, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-4"
                      >
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-3 w-64" />
                          <Skeleton className="h-3 w-40" />
                        </div>
                        <Skeleton className="h-5 w-16" />
                      </div>
                    ))}
                  </div>
                )}
                {!isLoading && vouchers.length === 0 && (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    Không có voucher phù hợp cho đơn hàng hiện tại
                  </div>
                )}
                {!isLoading &&
                  vouchers.map((v) => (
                    <VoucherItem
                      key={v.id}
                      voucher={v as PosVoucher}
                      selected={selectedId === v.id}
                      onSelect={setSelectedId}
                    />
                  ))}
              </div>
            </div>
          </div>

          {/* show more - real pagination */}
          {!isLoading && canLoadMore && (
            <div className="flex justify-center pt-2 flex-shrink-0">
              <Button variant="outline" size="sm" onClick={loadMore}>
                Xem thêm
              </Button>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 bg-white py-2 flex-shrink-0">
            <VoucherActions
              onCancel={handleCancel}
              onApply={handleApplyDiscount}
              isApplyDisabled={!selectedId}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
