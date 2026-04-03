"use client";

import * as React from "react";
import { CheckIcon, ChevronsUpDownIcon, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useGetProductsQuery,
  useGetProductByIdQuery,
} from "@/store/features/product/productApi";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ProductEntity } from "@/types/product";

interface ProductComboboxProps {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
  disabled?: boolean;
}

export function ProductCombobox({
  value,
  onValueChange,
  placeholder = "Chọn sản phẩm...",
  searchPlaceholder = "Tìm kiếm sản phẩm...",
  emptyText = "Không tìm thấy sản phẩm.",
  className,
  disabled = false,
}: ProductComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 500);

  const {
    data: productsResponse,
    isLoading,
    error,
  } = useGetProductsQuery(
    {
      pageNum: 1,
      pageSize: debouncedSearchQuery ? 50 : 10,
      search: debouncedSearchQuery || undefined,
      sortBy: "Name",
      sortDirection: "asc",
    },
    {
      skip: !open,
    }
  );

  const products: ProductEntity[] =
    (productsResponse?.data as ProductEntity[]) || [];

  const { data: selectedProductResponse } = useGetProductByIdQuery(
    value as string,
    {
      skip: !value,
    }
  );

  const selectedProduct: ProductEntity | undefined =
    products.find((p: ProductEntity) => p.id === value) ||
    (selectedProductResponse?.data as unknown as ProductEntity | undefined);

  if (isLoading) {
    return (
      <Button
        variant="outline"
        className={cn("w-full justify-between font-normal", className)}
        disabled={true}
      >
        Đang tải sản phẩm...
        <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
    );
  }

  if (error) {
    return (
      <Button
        variant="outline"
        className={cn(
          "w-full justify-between font-normal text-red-500",
          className
        )}
        disabled={true}
      >
        Lỗi tải sản phẩm
        <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between font-normal",
            !value && "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          {selectedProduct ? (
            <div className="flex items-center gap-2 w-full min-w-0">
              <Package className="h-4 w-4 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="truncate">{selectedProduct.name}</div>
                {selectedProduct.productCode && (
                  <div className="text-xs text-muted-foreground truncate">
                    {selectedProduct.productCode}
                  </div>
                )}
              </div>
            </div>
          ) : (
            placeholder
          )}
          <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command>
          <CommandInput
            placeholder={searchPlaceholder}
            value={searchQuery}
            onValueChange={setSearchQuery}
            className="border-0 focus:ring-0"
          />
          <CommandList
            className="max-h-[300px] overflow-y-auto"
            onWheel={(e) => {
              e.preventDefault();
              const target = e.currentTarget;
              target.scrollTop += e.deltaY;
            }}
          >
            {isLoading ? (
              <CommandEmpty className="py-6 px-4 text-center text-sm text-muted-foreground">
                Đang tìm kiếm...
              </CommandEmpty>
            ) : error ? (
              <CommandEmpty className="py-6 px-4 text-center text-sm text-red-500">
                Lỗi tìm kiếm sản phẩm
              </CommandEmpty>
            ) : products.length === 0 ? (
              <CommandEmpty className="py-6 px-4 text-center text-sm text-muted-foreground">
                {debouncedSearchQuery ? emptyText : "Không có sản phẩm nào"}
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {!debouncedSearchQuery && (
                  <div className="px-3 py-2 text-xs text-muted-foreground border-b"></div>
                )}
                {products.map((product: ProductEntity) => (
                  <CommandItem
                    key={product.id}
                    value={`${product.name} ${product.productCode}`}
                    onSelect={() => {
                      onValueChange(product.id === value ? "" : product.id);
                      setOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-accent"
                  >
                    <CheckIcon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        value === product.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <Package className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{product.name}</div>
                      {product.productCode && (
                        <div className="text-xs text-muted-foreground truncate mt-1">
                          {product.productCode}
                        </div>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
