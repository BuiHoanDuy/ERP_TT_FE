"use client";
import { useEffect, useState } from "react";
import type { ProductEntity, ProductFormData } from "@/types/product";
import { useUpdateProductMutation } from "@/store/features/product/productApi";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductEntity | null;
}

export default function EditProductModal({
  isOpen,
  onClose,
  product,
}: EditProductModalProps) {
  const [name, setName] = useState("");
  const [productCode, setProductCode] = useState("");
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");

  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setProductCode(product.productCode || "");
      setSku(product.sku || "");
      setBarcode(product.barcode || "");
      // setAllowSale(product.allowSale ?? true);
    }
  }, [product]);

  const [updateProduct, { isLoading }] = useUpdateProductMutation();

  const handleSubmit = async () => {
    if (!product) return;
    const formData = new FormData();
    formData.append("name", name);
    formData.append("productCode", productCode);
    if (sku) formData.append("sku", sku);
    if (barcode) formData.append("barcode", barcode);

    try {
      await updateProduct({
        id: product.id,
        data: formData as ProductFormData,
      }).unwrap();
      onClose();
    } catch (e) {
      console.error("Update product failed", e);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chỉnh sửa sản phẩm"
      description="Cập nhật thông tin cơ bản của sản phẩm"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Tên sản phẩm</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên"
            />
          </div>
          <div>
            <Label>Mã sản phẩm</Label>
            <Input
              value={productCode}
              onChange={(e) => setProductCode(e.target.value)}
              placeholder="Nhập mã"
            />
          </div>
          <div>
            <Label>SKU</Label>
            <Input
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="Nhập SKU"
            />
          </div>
          <div>
            <Label>Barcode</Label>
            <Input
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Nhập barcode"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
