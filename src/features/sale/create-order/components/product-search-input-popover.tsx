"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Search, Plus } from "lucide-react";
import { useGetProductsQuery } from "@/store/features/product/productApi";
import { ProductEntity } from "@/types/product";

type ProductSearchInputPopoverProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inputValue: string;
  onInputChange: (value: string) => void;
  products: ProductEntity[];
  onSelectProduct: (product: ProductEntity) => void;
  onQuickAdd: () => void;
};

const ProductSearchInputPopover: React.FC<ProductSearchInputPopoverProps> = ({
  open,
  onOpenChange,
  inputValue,
  onInputChange,
  products,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [search, setSearch] = useState("");
  const [rawTerm, setRawTerm] = useState(inputValue);
  const [pageSize, setPageSize] = useState<number>(10);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(rawTerm.trim());
    }, 300);
    return () => clearTimeout(id);
  }, [rawTerm]);

  // Update rawTerm when inputValue changes from parent
  useEffect(() => {
    setRawTerm(inputValue);
  }, [inputValue]);

  const { data: apiRes, isFetching } = useGetProductsQuery({
    pageNum: 1,
    pageSize,
    search,
  });
  const apiProducts: any[] = useMemo(() => apiRes?.data || [], [apiRes]);
  const visibleProducts =
    apiProducts.length > 0 || search ? apiProducts : products || [];

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 16 && !isFetching) {
      setPageSize((p) => p + 10);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen);
    if (!newOpen) {
      // Reset search when popover closes
      setRawTerm("");
      onInputChange("");
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            readOnly
            value={rawTerm || inputValue}
            onClick={() => handleOpenChange(true)}
            placeholder="Tìm theo tên, mã SKU, hoặc quét mã Barcode... (F3)"
            className="pl-10 cursor-pointer"
          />
        </div>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-[600px] max-w-[80vw]">
        <div className="border-b p-3">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2"
            onClick={() => {
              handleOpenChange(false);
              onQuickAdd();
            }}
          >
            <Plus className="h-4 w-4" />
            Thêm mới sản phẩm
          </Button>
        </div>
        <Command>
          <CommandInput
            placeholder="Tìm kiếm sản phẩm"
            value={rawTerm}
            onValueChange={(v) => {
              onInputChange(v);
              setRawTerm(v);
            }}
          />
          <CommandList
            ref={listRef as any}
            onScroll={handleScroll}
            className="max-h-[320px] overflow-y-auto"
          >
            <CommandEmpty>Không tìm thấy sản phẩm</CommandEmpty>
            <CommandGroup>
              {visibleProducts?.map((product: ProductEntity) => (
                <CommandItem
                  key={product.id}
                  value={`${product.name} ${product.productCode || product.sku || ""}`}
                  className="py-3"
                  onSelect={() => {
                    onSelectProduct(product);
                    handleOpenChange(false);
                  }}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                        {product.thumbnailUrl && (
                          <img
                            src={product.thumbnailUrl}
                            alt={product.name}
                            width={20}
                            height={20}
                          />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">
                          {product.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {product.sku || product.productCode}
                        </div>
                        <div className="text-xs text-blue-600">
                          {product.barcode || product.productCode}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-sm">
                        {(
                          product.unitPriceAT ||
                          product.unitPriceBT ||
                          0
                        ).toLocaleString()}{" "}
                        {product.currency || "VND"}
                      </div>
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            {isFetching && (
              <div className="py-2 text-center text-xs text-muted-foreground">
                Đang tải...
              </div>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ProductSearchInputPopover;
