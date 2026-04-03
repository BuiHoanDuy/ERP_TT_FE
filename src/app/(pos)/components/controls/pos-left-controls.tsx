"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverAnchor,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandList,
} from "@/components/ui/command";
import { SearchProduct } from "@/app/(pos)/types";
import ProductDetailDialog from "./product/product-detail-dialog";
import ProductSearchItem from "./search/product-search-item";
import UtilityButtons from "./search/utility-buttons";
import ScanDialog from "./search/scan-dialog";
import { useBarcodeScanner } from "@/app/(pos)/hooks/scanner/use-barcode-scanner";
import { usePosProductSearch } from "@/app/(pos)/hooks/products/use-pos-product-search";
import { usePosScanAddToCart } from "@/app/(pos)/hooks/scanner/use-pos-scan-add-to-cart";
import PosOrderTab from "./pos-order-tab";
import { useProductSearchFocus } from "@/app/(pos)/hooks/use-pos-shortcuts";
import { useProductSelectLogic } from "@/app/(pos)/hooks/product/use-product-select-logic";

export default function PosLeftControls({
  resetOrderTabs,
}: { resetOrderTabs?: number } = {}) {
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<SearchProduct | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const {
    search,
    setSearch,
    results,
    isLoading: productsLoading,
    loadMore,
    hasMore,
  } = usePosProductSearch(open);

  const { handleProductSelect } = useProductSelectLogic();

  const handleSelect = (p: SearchProduct) => {
    setSelected(p);
    handleProductSelect(
      p,
      () => {
        setDetailOpen(true);
      },
      () => {
        setOpen(false);
      }
    );
  };

  const { handleScan } = usePosScanAddToCart({
    onFound: (prod: any) => {
      const mapped: SearchProduct = {
        id: prod.id,
        name: prod.name,
        productCode: prod.productCode ?? prod.sku ?? prod.id,
        barcode: prod.barcode,
        uom: prod.uom ?? "item",
        thumbnailUrl:
          prod.thumbnailUrl || (prod.imageUrls?.[0] as string | undefined),
      } as any;
      setSelected(mapped);
      handleProductSelect(
        mapped,
        () => {
          setDetailOpen(true);
        },
        () => {
          setOpen(false);
        }
      );
    },
  });

  useBarcodeScanner({ onScan: handleScan });

  React.useEffect(() => {
    if (!open) setSearch("");
  }, [open, setSearch]);

  const inputRef = React.useRef<HTMLInputElement>(null);
  useProductSearchFocus(inputRef);

  return (
    <>
      <div className="flex flex-1 items-center gap-2 sm:gap-3">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverAnchor asChild>
            <div className="relative w-[180px] sm:w-[220px] md:w-[260px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black" />
              <Input
                ref={inputRef}
                className="h-9 rounded-md border-none bg-white/95 pl-9 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-white cursor-text"
                placeholder="Thêm sản phẩm vào đơn (F3) "
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                data-pos-search-input
              />
            </div>
          </PopoverAnchor>
          <PopoverContent
            align="start"
            side="bottom"
            sideOffset={16}
            className="z-50 w-[min(92vw,880px)] p-0"
            onOpenAutoFocus={(e) => e.preventDefault()}
            onInteractOutside={(e) => {
              const target = e.target as HTMLElement;
              if (target?.closest("[data-pos-search-input]")) {
                e.preventDefault();
              }
            }}
          >
            <Command>
              <CommandList
                className="max-h-[60vh] overflow-y-auto"
                onScroll={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  if (
                    hasMore &&
                    el.scrollTop + el.clientHeight >= el.scrollHeight - 40
                  ) {
                    loadMore();
                  }
                }}
              >
                <CommandEmpty>
                  {productsLoading
                    ? "Đang tìm kiếm..."
                    : "Không tìm thấy sản phẩm"}
                </CommandEmpty>
                <CommandGroup heading="Gợi ý nhanh">
                  {(results ?? []).map((p: SearchProduct) => (
                    <ProductSearchItem
                      key={p.id}
                      product={{
                        id: p.id,
                        name: p.name,
                        productCode: p.productCode ?? p.id,
                        barcode: p.barcode,
                        uom: p.uom,
                        thumbnailUrl:
                          (p as any).thumbnailUrl ||
                          ((p as any).imageUrls?.[0] as string | undefined),
                      }}
                      onSelect={handleSelect}
                    />
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        <UtilityButtons onQrCodeClick={() => setScanOpen(true)} />

        <PosOrderTab key={resetOrderTabs} />
      </div>
      <ProductDetailDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        product={selected}
        onApply={() => setDetailOpen(false)}
      />
      <ScanDialog
        open={scanOpen}
        onOpenChange={setScanOpen}
        onManualSubmit={handleScan}
      />
    </>
  );
}
