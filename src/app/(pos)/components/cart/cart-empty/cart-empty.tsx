"use client";
import React from "react";
import { IconShoppingCart } from "@tabler/icons-react";

export default function CartEmpty() {
  return (
    <tr>
      <td colSpan={8} className="py-24 text-center border-t">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center">
            <IconShoppingCart className="h-10 w-10" />
          </div>
          <p className="text-sm font-medium">Giỏ hàng trống</p>
          <p className="text-xs">Hãy thêm sản phẩm vào giỏ hàng</p>
        </div>
      </td>
    </tr>
  );
}
