"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Package, Plus, Minus } from "lucide-react";
import { useGetProductsQuery } from "@/store/features/product/productApi";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";

type Product = any;

type QuickSelectModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog?: Product[]; // optional, fetching is handled internally now
  selectionMap: Record<string, { checked: boolean; qty: number }>;
  onChangeSelection: (
    productId: string,
    patch: { checked?: boolean; qty?: number }
  ) => void;
  onAddProduct: (products: Array<Product & { quantity?: number }>) => void;
};

const QuickSelectModal: React.FC<QuickSelectModalProps> = ({
  open,
  onOpenChange,
  selectionMap,
  onChangeSelection,
  onAddProduct,
}) => {
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState<number>(10);
  const listRef = useRef<HTMLDivElement | null>(null);

  const debouncedSetSearch = useDebouncedCallback((value: string) => {
    setSearch(value.trim());
  }, 400);

  const { data: productsRes, isFetching } = useGetProductsQuery({
    pageNum: 1,
    pageSize,
    search,
  });
  const products: any[] = useMemo(() => productsRes?.data || [], [productsRes]);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const el = e.currentTarget;
      if (
        el.scrollTop + el.clientHeight >= el.scrollHeight - 16 &&
        !isFetching
      ) {
        setPageSize((prev) => prev + 10);
      }
    },
    [isFetching]
  );

  const increment = (p: any) => {
    const currentQty = selectionMap[p.id]?.qty || 0;
    onChangeSelection(p.id, { checked: true, qty: currentQty + 1 });
  };

  const decrement = (p: any) => {
    const currentQty = selectionMap[p.id]?.qty || 0;
    const next = Math.max(currentQty - 1, 0);
    onChangeSelection(p.id, { checked: next > 0, qty: next > 0 ? next : 1 });
  };

  const selectedItems = useMemo(() => {
    return products
      .filter((p: any) => selectionMap[p.id]?.checked)
      .map((p: any) => ({ ...p, quantity: selectionMap[p.id]?.qty || 1 }));
  }, [products, selectionMap]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Chọn nhanh sản phẩm</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm sản phẩm"
              className="pl-10"
              onChange={(e) => debouncedSetSearch(e.target.value)}
            />
          </div>

          <div
            ref={listRef}
            onScroll={handleScroll}
            className="rounded-md border max-h-[56vh] overflow-y-auto"
          >
            {products.map((p: any) => (
              <div
                key={`qs-${p.id}`}
                className="flex items-center justify-between p-3 border-b hover:bg-gray-50"
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                    <Package className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{p.name}</div>
                    <div className="text-xs text-gray-500">
                      {p.sku || p.productCode}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Mặc định
                    </div>
                  </div>
                </div>
                <div className="text-right mr-4">
                  <div className="font-semibold text-sm">
                    {(p.unitPriceAT || p.unitPriceBT || 0).toLocaleString()}{" "}
                    {p.currency || "VND"}
                  </div>
                  {p.stock !== undefined && (
                    <div className="text-xs text-gray-600">
                      Tồn: {p.stock} | Có thể bán: {p.available}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => decrement(p)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    className="h-8 w-16 text-center"
                    value={selectionMap[p.id]?.qty || 0}
                    onChange={(e) => {
                      const val = Math.max(
                        parseInt(e.target.value || "0") || 0,
                        0
                      );
                      onChangeSelection(p.id, {
                        checked: val > 0,
                        qty: val > 0 ? val : 1,
                      });
                    }}
                  />
                  <Button size="icon" onClick={() => increment(p)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {isFetching && (
              <div className="py-3 text-center text-xs text-muted-foreground">
                Đang tải...
              </div>
            )}
          </div>

          {/* Selected summary */}
          <div className="rounded-md border p-2 flex items-start gap-2 text-sm">
            <div className="min-w-[140px] text-muted-foreground">
              Bạn đã chọn
            </div>
            <div className="flex-1 flex flex-wrap gap-2">
              {selectedItems.length === 0 && (
                <span className="text-muted-foreground">0 sản phẩm</span>
              )}
              {selectedItems.map((item: any) => (
                <span
                  key={`sel-${item.id}`}
                  className="px-2 py-1 rounded bg-muted/60"
                >
                  {item.name} × {item.quantity}
                </span>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Thoát
            </Button>
            <Button
              onClick={() => {
                onAddProduct(selectedItems);
                onOpenChange(false);
              }}
            >
              Chọn xong
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuickSelectModal;
