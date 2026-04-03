"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Package, Trash2 } from "lucide-react";

type Product = {
  id: string;
  lineKey?: string;
  name: string;
  sku?: string;
  available?: number;
  quantity?: number;
};

type ShippingAllocationTableProps = {
  products: Product[];
  quantities: Record<string, number>;
  onChangeQuantity: (productId: string, qty: number) => void;
  onRemoveProduct: (productId: string) => void;
};

const ShippingAllocationTable: React.FC<ShippingAllocationTableProps> = ({
  products,
  quantities,
  onChangeQuantity,
  onRemoveProduct,
}) => {
  return (
    <div className="rounded-md border overflow-hidden">
      <div className="grid grid-cols-12 bg-muted/60 text-xs font-medium text-muted-foreground px-3 py-2">
        <div className="col-span-1">STT</div>
        <div className="col-span-6">Sản phẩm</div>
        <div className="col-span-2 text-center">Số lượng</div>
        <div className="col-span-2">Ghi chú vận chuyển</div>
        <div className="col-span-1 text-right">Thao tác</div>
      </div>
      {products.length === 0 && (
        <div className="p-6 text-sm text-center text-muted-foreground">
          Chưa có sản phẩm để phân bổ
        </div>
      )}
      {products.map((p, idx) => {
        const key = p.lineKey || p.id;
        return (
          <div
            key={`ship-${key}`}
            className="grid grid-cols-12 items-center px-3 py-3 border-t gap-2"
          >
            <div className="col-span-1 text-sm">{idx + 1}</div>
            <div className="col-span-6">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                  <Package className="h-5 w-5 text-gray-400" />
                </div>
                <div>
                  <div className="text-sm font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.sku}</div>
                  <div className="text-[11px] text-muted-foreground">
                    Có thể bán: {p.available}
                  </div>
                </div>
              </div>
            </div>
            <div className="col-span-2 text-center">
              <Input
                type="number"
                className="h-8 w-20 mx-auto"
                value={quantities[key] ?? p.quantity ?? 1}
                onChange={(e) =>
                  onChangeQuantity(key, parseInt(e.target.value || "1"))
                }
                readOnly
              />
            </div>
            <div className="col-span-2">
              <Input placeholder="Nhập" />
            </div>
            <div className="col-span-1 text-right">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRemoveProduct(key)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
      })}
      {products.length > 0 && (
        <div className="px-3 py-2 text-sm text-muted-foreground border-t">
          Tổng cộng {products.length} sản phẩm
        </div>
      )}
    </div>
  );
};

export default ShippingAllocationTable;
