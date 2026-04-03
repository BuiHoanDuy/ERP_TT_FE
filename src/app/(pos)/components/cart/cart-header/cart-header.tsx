"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { useClearAllShortcut } from "@/app/(pos)/hooks/use-pos-shortcuts";
interface CartHeaderProps {
  itemCount: number;
  onClearAll: () => void;
}

export default function CartHeader({ itemCount, onClearAll }: CartHeaderProps) {
  useClearAllShortcut(onClearAll, itemCount);

  return (
    <div className="flex items-center justify-between px-2 py-1.5 border-b bg-muted/50">
      <h3 className="text-[13px] font-medium">
        Giỏ hàng ({itemCount} sản phẩm)
      </h3>
      {itemCount > 0 && (
        <Button
          variant="outline"
          size="sm"
          onClick={onClearAll}
          className="h-7 px-2 text-xs"
          title="Xóa toàn bộ sản phẩm trong đơn hàng đang thao tác (Alt + 4)"
        >
          Xóa tất cả
        </Button>
      )}
    </div>
  );
}
