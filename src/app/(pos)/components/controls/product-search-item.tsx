"use client";

import React from "react";
import { CommandItem } from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";

export type SearchProduct = {
  name: string;
  sku: string;
  img?: string;
  hot?: boolean;
};

export default function ProductSearchItem({
  product,
  onSelect,
}: {
  product: SearchProduct;
  onSelect: (p: SearchProduct) => void;
}) {
  return (
    <CommandItem onSelect={() => onSelect(product)} className="py-3">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 overflow-hidden rounded bg-muted">
          <img
            src="/logo/app_logo.png"
            alt="Hoàn Duy Webiste"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium max-w-[360px] sm:max-w-[500px]">
              {product.name}
            </span>
            {product.hot && (
              <Badge variant="secondary" className="text-[10px]">
                Bán chạy
              </Badge>
            )}
          </div>
          <div className="text-xs text-muted-foreground truncate">
            {product.sku}
          </div>
        </div>
      </div>
    </CommandItem>
  );
}
