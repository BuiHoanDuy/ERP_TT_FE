"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Trash2,
  RotateCcw,
  Edit,
  X,
  Truck,
  Phone,
  MapPin,
} from "lucide-react";
import ShippingControls from "./shipping-controls";
import ShippingAllocationTable from "./shipping-allocation-table";
import ShippingRecipientInfo from "./shipping-recipient-info";

export type ShippingBatch = {
  method: string;
  partner: string;
  fee: string | number;
  note?: string;
  // Use composite key (lineKey or fallback to id) so split lines can be allocated separately
  quantities: Record<string, number>;
  recipientName?: string;
  recipientPhone?: string;
  recipientAddress?: string;
};

type ShippingBatchCardProps = {
  batch: ShippingBatch;
  batchIndex: number;
  customer?:
    | { name?: string; phone?: string; address?: string }
    | null
    | undefined;
  products: Array<{
    id: string;
    lineKey?: string;
    name: string;
    sku?: string;
    available?: number;
    quantity?: number;
  }>;
  allBatches: ShippingBatch[];
  onChangeBatch: (index: number, patch: Partial<ShippingBatch>) => void;
  onAddBatch: () => void;
  onDeleteBatch: (index: number) => void;
  onResetBatch: (index: number) => void;
  onRemoveProduct: (productId: string) => void;
  onAddProductToBatch: (
    batchIndex: number,
    productId: string,
    quantity: number
  ) => void;
  onUpdateProductQuantity?: (
    batchIndex: number,
    productId: string,
    quantity: number
  ) => void;
};

const ShippingBatchCard: React.FC<ShippingBatchCardProps> = ({
  batch,
  batchIndex,
  customer,
  products,
  allBatches,
  onChangeBatch,
  onAddBatch,
  onDeleteBatch,
  onResetBatch,
  onRemoveProduct,
  onAddProductToBatch,
  onUpdateProductQuantity,
}) => {
  const [isEditingCustomer, setIsEditingCustomer] = useState(false);
  const [tempCustomerInfo, setTempCustomerInfo] = useState({
    recipientName: batch.recipientName || customer?.name || "",
    recipientPhone: batch.recipientPhone || customer?.phone || "",
    recipientAddress: batch.recipientAddress || customer?.address || "",
  });

  // Check if customer has any information
  const hasCustomer =
    customer && (customer.name || customer.phone || customer.address);

  // Auto-set to pickup if no customer information
  React.useEffect(() => {
    if (!hasCustomer && batch.method !== "pickup") {
      onChangeBatch(batchIndex, { method: "pickup" });
    }
  }, [hasCustomer, batch.method, batchIndex, onChangeBatch]);

  // Get products that are not assigned to any batch
  const getAvailableProducts = () => {
    return products.filter((product) => {
      // Check if product is assigned to any batch (including current batch)
      const isAssignedToAnyBatch = allBatches.some((otherBatch, otherIndex) => {
        // Skip the current batch when checking assignments
        if (otherIndex === batchIndex) return false;
        const key = product.lineKey || product.id;
        return otherBatch.quantities[key] && otherBatch.quantities[key] > 0;
      });

      // Only show products that are not assigned to any other batch
      return !isAssignedToAnyBatch;
    });
  };
  const availableProducts = getAvailableProducts();

  const handleSaveCustomerInfo = () => {
    onChangeBatch(batchIndex, {
      recipientName: tempCustomerInfo.recipientName,
      recipientPhone: tempCustomerInfo.recipientPhone,
      recipientAddress: tempCustomerInfo.recipientAddress,
    });
    setIsEditingCustomer(false);
  };

  const handleCancelEdit = () => {
    setTempCustomerInfo({
      recipientName: batch.recipientName || customer?.name || "",
      recipientPhone: batch.recipientPhone || customer?.phone || "",
      recipientAddress: batch.recipientAddress || customer?.address || "",
    });
    setIsEditingCustomer(false);
  };

  const handleClearCustomerInfo = () => {
    setTempCustomerInfo({
      recipientName: "",
      recipientPhone: "",
      recipientAddress: "",
    });
    onChangeBatch(batchIndex, {
      recipientName: "",
      recipientPhone: "",
      recipientAddress: "",
    });
  };

  const isPickup = batch.method === "pickup";

  return (
    <Card className="">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg"> Đợt giao {batchIndex + 1}</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onAddBatch}>
              <Plus className="h-4 w-4 mr-1" /> Thêm đợt giao hàng
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-red-600"
              onClick={() => onDeleteBatch(batchIndex)}
            >
              <Trash2 className="h-4 w-4 mr-1" /> Xóa đợt
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onResetBatch(batchIndex)}
            >
              <RotateCcw className="h-4 w-4 mr-1" /> Làm lại
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold text-gray-900">
                Thông tin người nhận
              </div>
              <div className="flex items-center gap-2">
                {!isEditingCustomer ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingCustomer(true)}
                    className="h-8 px-3 text-sm font-medium"
                  >
                    <Edit className="h-4 w-4 mr-1" /> Chỉnh sửa
                  </Button>
                ) : (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleSaveCustomerInfo}
                      className="h-8 px-3 text-sm font-medium bg-blue-600 hover:bg-blue-700"
                    >
                      Lưu
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCancelEdit}
                      className="h-8 px-3 text-sm font-medium"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                {isPickup && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={handleClearCustomerInfo}
                  >
                    Xóa thông tin
                  </Button>
                )}
              </div>
            </div>
            {isEditingCustomer ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Truck className="h-4 w-4 text-blue-600" />
                  </div>
                  <Input
                    className="h-11 text-sm"
                    placeholder="Tên người nhận"
                    value={tempCustomerInfo.recipientName}
                    onChange={(e) =>
                      setTempCustomerInfo((prev) => ({
                        ...prev,
                        recipientName: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-4 w-4 text-green-600" />
                  </div>
                  <Input
                    className="h-11 text-sm"
                    placeholder="Số điện thoại người nhận"
                    value={tempCustomerInfo.recipientPhone}
                    onChange={(e) =>
                      setTempCustomerInfo((prev) => ({
                        ...prev,
                        recipientPhone: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <MapPin className="h-4 w-4 text-orange-600" />
                  </div>
                  <Input
                    className="h-11 text-sm flex-1"
                    placeholder="Địa chỉ người nhận"
                    value={tempCustomerInfo.recipientAddress}
                    onChange={(e) =>
                      setTempCustomerInfo((prev) => ({
                        ...prev,
                        recipientAddress: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            ) : (
              <ShippingRecipientInfo
                customer={customer as any}
                value={{
                  recipientName: batch.recipientName,
                  recipientPhone: batch.recipientPhone,
                  recipientAddress: batch.recipientAddress,
                }}
                onChange={(patch) => onChangeBatch(batchIndex, patch as any)}
                readOnly={true}
              />
            )}
          </div>
          <div className="space-y-4">
            <div className="text-lg font-semibold text-gray-900">
              Thông tin vận chuyển
            </div>
            {!hasCustomer && (
              <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-amber-200 flex items-center justify-center">
                    <span className="text-xs font-bold">!</span>
                  </div>
                  <span>
                    Chưa có thông tin khách hàng - chỉ cho phép &quot;Khách lấy
                    tại cửa hàng&quot;
                  </span>
                </div>
              </div>
            )}
            <ShippingControls
              method={batch.method}
              partner={batch.partner}
              fee={batch.fee}
              note={batch.note}
              customer={customer}
              onChange={(patch) => onChangeBatch(batchIndex, patch)}
            />
          </div>
        </div>

        {/* Product Selector */}
        <div className="space-y-2">
          <div className="text-sm font-semibold">
            Thêm sản phẩm vào đợt giao
          </div>
          <div className="flex gap-2">
            <Select
              onValueChange={(productId) => {
                const product = products.find(
                  (p) => (p.lineKey || p.id) === productId
                );
                if (product) {
                  onAddProductToBatch(
                    batchIndex,
                    productId,
                    product.quantity || 1
                  );
                }
              }}
              disabled={availableProducts.length === 0}
            >
              <SelectTrigger className="flex-1">
                <SelectValue
                  placeholder={
                    availableProducts.length === 0
                      ? "Tất cả sản phẩm đã được phân bổ"
                      : "Chọn sản phẩm để thêm vào đợt giao"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {availableProducts.map((product) => {
                  const key = product.lineKey || product.id;
                  return (
                    <SelectItem key={key} value={key}>
                      {product.name} ({product.sku})
                    </SelectItem>
                  );
                })}
                {availableProducts.length === 0 && (
                  <div className="px-2 py-1.5 text-sm text-gray-500">
                    Tất cả sản phẩm đã được phân bổ
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>
          {availableProducts.length === 0 && (
            <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-blue-200 flex items-center justify-center">
                  <span className="text-xs font-bold">i</span>
                </div>
                <span>
                  Tất cả sản phẩm đã được phân bổ cho các đợt giao khác
                </span>
              </div>
            </div>
          )}
        </div>

        <ShippingAllocationTable
          products={
            products.filter(
              (p) => batch.quantities[p.lineKey || p.id] > 0
            ) as any
          }
          quantities={batch.quantities}
          onChangeQuantity={(productKey, qty) => {
            onChangeBatch(batchIndex, {
              quantities: { ...batch.quantities, [productKey]: qty },
            });
            // Also call the sync handler if provided
            if (onUpdateProductQuantity) {
              const product = products.find(
                (p) => (p.lineKey || p.id) === productKey
              );
              if (product) {
                onUpdateProductQuantity(batchIndex, product.id, qty);
              }
            }
          }}
          onRemoveProduct={(productKey) => onRemoveProduct(productKey)}
        />
      </CardContent>
    </Card>
  );
};

export default ShippingBatchCard;
