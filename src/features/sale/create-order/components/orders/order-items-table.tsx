"use client";

import React, { useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Package, Trash2, MoreVertical } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type OrderItemsTableProps<
  TItem extends {
    id: string;
    name: string;
    productCode?: string;
    sku?: string;
    unitPriceAT?: number;
    unitPriceBT?: number;
    uom?: string;
    taxRate?: number;
    currency?: string;
    quantity?: number;
    promotionalPrice?: number;
    promotionName?: string;
    promotionType?: string;
    benefitType?: string;
    benefitValue?: number;
  },
> = {
  items: TItem[];
  splitLines: boolean;
  onChangeQuantity: (index: number, quantity: number) => void;
  onRemove: (index: number, product: TItem) => void;
  // Discount related props
  appliedVoucher?: any | null;
  usedPoints?: number;
  discountAmount?: number;
  promotionDiscount?: number;
  voucherDiscount?: number;
  loyaltyPoints?: number;
  pointsDiscount?: number;
};

const OrderItemsTable = <
  TItem extends {
    id: string;
    name: string;
    productCode?: string;
    sku?: string;
    unitPriceAT?: number;
    unitPriceBT?: number;
    uom?: string;
    taxRate?: number;
    currency?: string;
    quantity?: number;
    promotionalPrice?: number;
    promotionName?: string;
    promotionType?: string;
    benefitType?: string;
    benefitValue?: number;
  },
>({
  items,
  splitLines,
  onChangeQuantity,
  onRemove,
  usedPoints,
  promotionDiscount = 0,
  voucherDiscount = 0,
  loyaltyPoints = 0,
  pointsDiscount = 0,
}: OrderItemsTableProps<TItem>) => {
  const data = useMemo(() => {
    // In split-lines mode we no longer auto-expand quantity into multiple rows.
    // We display rows as-is; adding the same product again will create a new row.
    return items;
  }, [items, splitLines]);

  // Calculate subtotal (before any discounts)
  const subtotal = useMemo(() => {
    return items.reduce((sum, p) => {
      // Use promotional price if available, otherwise use unitPriceAT or unitPriceBT
      const price = p.promotionalPrice || p.unitPriceAT || p.unitPriceBT || 0;
      const qty = p.quantity || 1;
      return sum + price * qty;
    }, 0);
  }, [items]);

  // Calculate total with tax
  const totalWithTax = useMemo(() => {
    return items.reduce((sum, p) => {
      // Use promotional price if available, otherwise use unitPriceAT or unitPriceBT
      const price = p.promotionalPrice || p.unitPriceAT || p.unitPriceBT || 0;
      const qty = p.quantity || 1;
      const subtotal = price * qty;

      // Calculate tax
      const taxRate = p.taxRate || 0;
      const taxAmount = (subtotal * taxRate) / 100;

      return sum + subtotal + taxAmount;
    }, 0);
  }, [items]);

  // Calculate final total after all discounts
  const finalTotal =
    totalWithTax - promotionDiscount - voucherDiscount - pointsDiscount;

  return (
    <div
      key={`${promotionDiscount}-${voucherDiscount}-${usedPoints}-${loyaltyPoints}`}
      className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50/50">
            <TableHead className="w-12 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">
              STT
            </TableHead>
            <TableHead className="min-w-[200px] text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Sản phẩm
            </TableHead>
            <TableHead className="w-20 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Số lượng
            </TableHead>
            <TableHead className="w-16 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Đơn vị
            </TableHead>
            <TableHead className="w-24 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Đơn giá
            </TableHead>
            <TableHead className="w-16 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Thuế
            </TableHead>
            <TableHead className="w-28 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Thành tiền
            </TableHead>
            <TableHead className="w-16 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Thao tác
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((product, index) => {
            const qty = product.quantity || 1;
            // Use promotional price if available, otherwise use unitPriceAT or unitPriceBT
            const price =
              product.promotionalPrice ||
              product.unitPriceAT ||
              product.unitPriceBT ||
              0;
            const currency = product.currency || "VND";
            const subtotal = price * qty;

            // Calculate tax
            const taxRate = product.taxRate || 0;
            const taxAmount = (subtotal * taxRate) / 100;

            // Final total price including tax
            const totalPrice = subtotal + taxAmount;

            return (
              <TableRow
                key={`${product.id}-${index}`}
                className="hover:bg-gray-50/50"
              >
                {/* STT */}
                <TableCell className="text-center">
                  <div className="inline-flex items-center justify-center w-6 h-6 bg-gray-100 text-gray-600 text-sm font-medium rounded-full">
                    {index + 1}
                  </div>
                </TableCell>

                {/* Product Info with Hover Popup */}
                <TableCell className="min-w-[200px]">
                  <Popover>
                    <PopoverTrigger asChild>
                      <div className="flex items-center gap-3 min-w-0 cursor-pointer group">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg flex items-center justify-center shrink-0 border border-blue-200 group-hover:shadow-sm transition-shadow">
                          <Package className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                          <div className="text-sm font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                            {product.name}
                          </div>
                          <div className="text-xs text-gray-500 truncate font-mono">
                            {product.sku || product.productCode}
                          </div>
                        </div>
                      </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-4" align="start">
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg flex items-center justify-center shrink-0 border border-blue-200">
                            <Package className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="space-y-2 flex-1">
                            <h3 className="font-semibold text-gray-900">
                              {product.name}
                            </h3>
                            <div className="text-sm text-gray-500 font-mono">
                              {product.sku || product.productCode}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Đơn vị:</span>
                            <span className="ml-2 font-medium">
                              {product.uom || "KG"}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500">Thuế:</span>
                            <span className="ml-2 font-medium">
                              {product.taxRate || 0}%
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500">Đơn giá BT:</span>
                            <span className="ml-2 font-medium">
                              {(product.unitPriceBT || 0)?.toLocaleString?.()}{" "}
                              {currency}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500">Đơn giá AT:</span>
                            <span className="ml-2 font-medium">
                              {(product.unitPriceAT || 0)?.toLocaleString?.()}{" "}
                              {currency}
                            </span>
                          </div>
                          {product.promotionalPrice && (
                            <>
                              <div>
                                <span className="text-gray-500">
                                  Giá khuyến mãi:
                                </span>
                                <span className="ml-2 font-medium text-red-600">
                                  {product.promotionalPrice?.toLocaleString?.()}{" "}
                                  {currency}
                                </span>
                              </div>
                              {product.promotionName && (
                                <div>
                                  <span className="text-gray-500">Tên KM:</span>
                                  <span className="ml-2 font-medium text-blue-600">
                                    {product.promotionName}
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </TableCell>

                {/* Quantity */}
                <TableCell className="text-center">
                  <Input
                    type="number"
                    step="0.01"
                    value={product.quantity || 1}
                    className="h-8 w-16 text-center text-sm font-medium border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    onChange={(e) =>
                      onChangeQuantity(index, parseFloat(e.target.value) || 1)
                    }
                    min="1"
                  />
                </TableCell>

                {/* UOM */}
                <TableCell className="text-center">
                  <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-gray-700 text-sm font-medium">
                    {product.uom || "KG"}
                  </span>
                </TableCell>

                {/* Unit Price */}
                <TableCell className="text-right">
                  {product.promotionalPrice ? (
                    <div className="space-y-1">
                      {/* Original price (crossed out) */}
                      <div className="text-sm text-gray-400 line-through">
                        {(
                          product.unitPriceBT ||
                          product.unitPriceAT ||
                          0
                        )?.toLocaleString?.()}{" "}
                        <span className="text-xs">{currency}</span>
                      </div>
                      {/* Promotional price */}
                      <div className="text-sm font-semibold text-red-600">
                        {product.promotionalPrice?.toLocaleString?.()}{" "}
                        <span className="text-xs text-gray-500">
                          {currency}
                        </span>
                      </div>
                      {/* Promotion info */}
                      {product.promotionName && (
                        <div className="text-xs text-blue-600 font-medium">
                          {product.promotionName}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-sm font-semibold text-gray-900">
                      {price?.toLocaleString?.()}{" "}
                      <span className="text-xs text-gray-500">{currency}</span>
                    </div>
                  )}
                </TableCell>

                {/* Tax */}
                <TableCell className="text-center">
                  <span className="inline-flex items-center px-2 py-1 rounded-md bg-orange-100 text-orange-700 text-sm font-medium">
                    {product.taxRate || 0}%
                  </span>
                </TableCell>

                {/* Total */}
                <TableCell className="text-right">
                  <div className="text-sm font-bold text-red-600">
                    {totalPrice.toLocaleString()}{" "}
                    <span className="text-xs text-gray-500">{currency}</span>
                  </div>
                </TableCell>

                {/* Actions - Three Dots Menu */}
                <TableCell className="text-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors duration-150"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem
                        onClick={() => onRemove(index, product)}
                        className="text-red-600 focus:text-red-600 focus:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Xóa khỏi đơn hàng
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {/* Total Amount Section */}
      {data.length > 0 && (
        <div className="border-t border-gray-200 bg-gray-50/50 px-6 py-4">
          <div className="flex justify-end">
            <div className="space-y-2 text-right min-w-[300px]">
              {/* Subtotal before any discounts */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">TỔNG CỘNG:</span>
                <span className="font-semibold text-gray-900">
                  {subtotal.toLocaleString()} VNĐ
                </span>
              </div>

              {/* Tax */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">THUẾ:</span>
                <span className="font-medium text-gray-700">
                  {(totalWithTax - subtotal).toLocaleString()} VNĐ
                </span>
              </div>

              {/* Subtotal with tax */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">TỔNG CỘNG (CÓ THUẾ):</span>
                <span className="font-semibold text-gray-900">
                  {totalWithTax.toLocaleString()} VNĐ
                </span>
              </div>

              {/* Promotion Discount */}
              {promotionDiscount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">GIẢM GIÁ TỪ KM:</span>
                  <span className="font-medium text-red-600">
                    -{promotionDiscount.toLocaleString()} VNĐ
                  </span>
                </div>
              )}

              {/* Voucher Discount */}
              {voucherDiscount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">GIẢM GIÁ TỪ VOUCHER:</span>
                  <span className="font-medium text-red-600">
                    -{voucherDiscount.toLocaleString()} VNĐ
                  </span>
                </div>
              )}

              {/* Points Discount */}
              {pointsDiscount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">GIẢM GIÁ TỪ ĐIỂM:</span>
                  <span className="font-medium text-orange-600">
                    -{pointsDiscount.toLocaleString()} VNĐ
                  </span>
                </div>
              )}

              {/* Loyalty Points */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">ĐIỂM TÍCH LUỸ:</span>
                <span className="font-medium text-blue-600">
                  {loyaltyPoints.toLocaleString()} ĐIỂM
                </span>
              </div>

              {/* Separator line */}
              <div className="border-t border-gray-300 my-2"></div>

              {/* Final Total */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 font-semibold">CÒN LẠI:</span>
                <span className="font-bold text-lg text-gray-900">
                  {finalTotal.toLocaleString()} VNĐ
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {data.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900 mb-1">
            Chưa có sản phẩm nào
          </h3>
          <p className="text-xs text-gray-500">
            Thêm sản phẩm vào đơn hàng để bắt đầu
          </p>
        </div>
      )}
    </div>
  );
};

export default OrderItemsTable;
