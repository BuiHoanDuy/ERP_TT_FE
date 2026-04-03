"use client";
import React from "react";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePosCart } from "@/app/(pos)/hooks";
import { CartHeader } from "./cart-header";
import { CartItem } from "./cart-item";
import { CartEmpty } from "./cart-empty";
import {
  isFractionalUnit,
  DEFAULT_FRACTIONAL_STEP,
} from "@/app/(pos)/constants/units";

export default function CartTable() {
  const { state, dispatch } = usePosCart();
  const { items } = state;

  // Filter items for display (hide gift items with quantity 0)
  const visibleItems = items.filter((item) => {
    if (item.isGift && item.quantity <= 0) {
      return false;
    }
    return true;
  });

  const removeItem = (id: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: id });
  };

  const updateQuantity = (id: string, quantity: number) => {
    const item = items.find((i) => i.id === id);
    const unit = (item?.unit || "").toString();

    let next = Number(quantity);
    if (!Number.isFinite(next)) next = 0;
    if (next < 0) next = 0;

    if (isFractionalUnit(unit)) {
      // Allow decimal; normalize to 1 decimal place for consistency
      next =
        Math.round(next / DEFAULT_FRACTIONAL_STEP) * DEFAULT_FRACTIONAL_STEP;
    } else {
      // Integer-only units like BOX, PACK, PCS ...
      next = Math.round(next);
    }

    dispatch({ type: "UPDATE_QUANTITY", payload: { id, quantity: next } });
  };

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  return (
    <div className="flex flex-col h-full min-h-0 rounded-md border overflow-hidden">
      <div className="flex-shrink-0">
        <CartHeader itemCount={visibleItems.length} onClearAll={clearCart} />
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        <div className="h-full overflow-x-auto overflow-y-auto text-[14px] md:text-[15px] max-h-[calc(100vh-240px)]">
          <Table className="min-w-[800px]">
            <TableHeader className="sticky top-0 z-10 bg-blue-50 shadow-sm text-[13px] md:text-[14px]">
              <TableRow>
                <TableHead className="w-[40px] text-center font-semibold">
                  STT
                </TableHead>
                <TableHead className="min-w-[200px] sm:min-w-[240px] font-semibold">
                  Sản phẩm
                </TableHead>
                <TableHead className="w-[60px] text-center font-semibold hidden sm:table-cell">
                  Đơn vị
                </TableHead>
                <TableHead className="w-[100px] text-center font-semibold">
                  Số lượng
                </TableHead>
                <TableHead className="w-[120px] text-right font-semibold">
                  Đơn giá (VND)
                </TableHead>
                <TableHead className="w-[100px] text-center font-semibold hidden md:table-cell">
                  Giảm giá
                </TableHead>
                <TableHead className="w-[120px] text-right font-semibold">
                  Thành tiền
                </TableHead>
                <TableHead className="w-[60px] text-center font-semibold">
                  Thao tác
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleItems.length === 0 ? (
                <CartEmpty />
              ) : (
                visibleItems.map((item, index) => (
                  <CartItem
                    key={`${item.id}-${index}`}
                    item={item}
                    index={index}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                  />
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
