"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Info, Package, Plus, Settings } from "lucide-react";

type Product = any;

type ProductSearchModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: Product[];
  onSelectProduct: (product: Product) => void;
};

const ProductSearchModal: React.FC<ProductSearchModalProps> = ({
  open,
  onOpenChange,
  catalog,
  onSelectProduct,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-lg font-semibold">
            THÔNG TIN ĐƠN HÀNG
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 overflow-y-auto max-h-[75vh]">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Tìm kiếm theo tên, mã SKU, hoặc quét mã barcode...(F3)"
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="sm">
              Chọn nhanh
            </Button>
            <Select defaultValue="online">
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="online">Giá bán online</SelectItem>
                <SelectItem value="retail">Giá bán lẻ</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
          <div className="bg-blue-50 p-2 rounded flex items-center gap-2">
            <Info className="h-4 w-4 text-blue-600" />
            <span className="text-sm text-blue-700">Thêm mới sản phẩm</span>
          </div>
          <div className="space-y-2">
            {catalog.map((product: any) => (
              <div
                key={product.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                    <Package className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{product.name}</div>
                    <div className="text-xs text-gray-500">{product.sku}</div>
                    <div className="text-xs text-blue-600">
                      {product.barcode}
                    </div>
                    <div className="text-xs text-gray-500">{product.unit}</div>
                  </div>
                </div>
                <div className="text-right mr-4">
                  <div className="font-semibold text-sm">
                    {product.price?.toLocaleString?.() || ""}
                  </div>
                </div>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => onSelectProduct(product)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductSearchModal;
