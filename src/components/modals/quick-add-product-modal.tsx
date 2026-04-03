"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Info } from "lucide-react";

interface QuickAddProductModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProductAdded: (product: any) => void;
}

const QuickAddProductModal: React.FC<QuickAddProductModalProps> = ({
  open,
  onOpenChange,
  onProductAdded,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    weight: 0,
    weightUnit: "g",
    barcode: "",
    unit: "",
    productType: "",
    retailPrice: 0,
    costPrice: 0,
    inventory: 0,
  });

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = {
      id: Date.now().toString(),
      price: formData.retailPrice,
      stock: formData.inventory,
      available: formData.inventory,
      quantity: 1,
      ...formData,
    };
    onProductAdded(product);
    onOpenChange(false);
    // Reset form
    setFormData({
      name: "",
      sku: "",
      weight: 0,
      weightUnit: "g",
      barcode: "",
      unit: "",
      productType: "",
      retailPrice: 0,
      costPrice: 0,
      inventory: 0,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Thêm nhanh sản phẩm
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Tên sản phẩm <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Nhập tên sản phẩm"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Mã sản phẩm/SKU</Label>
                <Input
                  value={formData.sku}
                  onChange={(e) => handleInputChange("sku", e.target.value)}
                  placeholder="Nhập tay hoặc dùng máy quét"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Khối lượng (dùng tính phí vận chuyển)
                </Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={formData.weight}
                    onChange={(e) =>
                      handleInputChange(
                        "weight",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    placeholder="0"
                    className="flex-1"
                  />
                  <Select
                    value={formData.weightUnit}
                    onValueChange={(value) =>
                      handleInputChange("weightUnit", value)
                    }
                  >
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="g">g</SelectItem>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="lb">lb</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Mã vạch/Barcode</Label>
                <Input
                  value={formData.barcode}
                  onChange={(e) => handleInputChange("barcode", e.target.value)}
                  placeholder="Nhập tay hoặc dùng máy quét"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Đơn vị tính</Label>
                <Input
                  value={formData.unit}
                  onChange={(e) => handleInputChange("unit", e.target.value)}
                  placeholder="Nhập đơn vị tính"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Loại sản phẩm</Label>
                <Input
                  value={formData.productType}
                  onChange={(e) =>
                    handleInputChange("productType", e.target.value)
                  }
                  placeholder="Nhập loại sản phẩm"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Giá bán lẻ</Label>
                <Input
                  type="number"
                  value={formData.retailPrice}
                  onChange={(e) =>
                    handleInputChange(
                      "retailPrice",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  Giá vốn
                  <Info className="h-4 w-4 text-gray-400" />
                </Label>
                <Input
                  type="number"
                  value={formData.costPrice}
                  onChange={(e) =>
                    handleInputChange(
                      "costPrice",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Tồn kho</Label>
                <Input
                  type="number"
                  value={formData.inventory}
                  onChange={(e) =>
                    handleInputChange(
                      "inventory",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Thoát
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              Thêm
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default QuickAddProductModal;
