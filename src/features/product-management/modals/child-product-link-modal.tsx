"use client";

import { useState, useEffect } from "react";
import {
  DataTableModal,
  type TableColumn,
  type FilterOption,
  type SelectedItem,
} from "@/components/ui/data-table-modal";
import { Input } from "@/components/ui/input";

export interface ChildProduct {
  id: string;
  name: string;
  productCode: string;
  sku: string;
  image?: string;
  productType?: string;
  price?: number;
}

export interface SelectedChildProduct {
  productId: string;
  quantity: number;
}

interface ChildProductLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedProducts: SelectedChildProduct[]) => void;
  parentProductName: string;
  products: ChildProduct[];
  productTypes: { label: string; value: string; displayAs?: string }[];
  selectedProducts: SelectedChildProduct[];
  onSelectedProductsChange: (products: SelectedChildProduct[]) => void;
  loading?: boolean;
  useExternalPagination?: boolean;
  onSearch?: (value: string) => void;
  onFilter?: (filterKey: string, value: string) => void;
  currentSearch?: string;
  currentFilters?: Record<string, string>;
  total?: number;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export function ChildProductLinkModal({
  isOpen,
  onClose,
  onConfirm,
  parentProductName,
  products,
  productTypes,
  selectedProducts,
  onSelectedProductsChange,
  loading = false,
  useExternalPagination = false,
  onSearch,
  onFilter,
  currentSearch = "",
  currentFilters = {},
  total = 0,
  currentPage = 1,
  pageSize = 20,
  onPageChange,
  onPageSizeChange,
}: ChildProductLinkModalProps) {
  const [localSelectedProducts, setLocalSelectedProducts] = useState<
    SelectedChildProduct[]
  >([]);

  const [productById, setProductById] = useState<Record<string, ChildProduct>>({});

  useEffect(() => {
    if (products && products.length > 0) {
      setProductById((prev) => {
        const next = { ...prev };
        products.forEach((p) => {
          next[p.id] = p;
        });
        return next;
      });
    }
  }, [products]);

  useEffect(() => {
    if (isOpen) {
      setLocalSelectedProducts(selectedProducts);
    }
  }, [isOpen, selectedProducts]);

  const selectedItems: SelectedItem[] = localSelectedProducts.map((sp) => ({
    id: sp.productId,
    quantity: sp.quantity,
  }));

  const handleSelectedItemsChange = (items: SelectedItem[]) => {
    const newSelectedProducts: SelectedChildProduct[] = items.map((item) => {
      const p = productById[item.id];
      return {
        productId: item.id,
        quantity: item.quantity || 1,
        ...(p ? { name: p.name, productCode: p.productCode, sku: p.sku, image: p.image } : {}),
      } as any;
    });
    setLocalSelectedProducts(newSelectedProducts);
  };

  const handleQuantityChange = (productId: string, quantity: string) => {
    const numQuantity = parseInt(quantity) || 0;
    if (numQuantity < 0) return;

    const updatedProducts = localSelectedProducts.map((p) =>
      p.productId === productId ? { ...p, quantity: numQuantity } : p
    );
    setLocalSelectedProducts(updatedProducts);
  };

  const getProductQuantity = (productId: string) => {
    const selected = localSelectedProducts.find(
      (p) => p.productId === productId
    );
    return selected?.quantity || 0;
  };

  const isQuantityValid = (quantity: number) => {
    return quantity > 0;
  };

  const columns: TableColumn<ChildProduct>[] = [
    {
      key: "product",
      header: "SẢN PHẨM",
      render: (product) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain rounded-lg"
              />
            ) : (
              <div className="text-gray-400 text-xs">IMG</div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div
              className="font-medium truncate max-w-[550px]"
              title={product.name}
            >
              {product.name}
            </div>
            <div
              className="text-sm text-gray-500 truncate max-w-[550px]"
              title={product.productCode}
            >
              {product.productCode}
            </div>
            <div
              className="text-sm text-gray-500 truncate max-w-[550px]"
              title={product.sku}
            >
              {product.sku}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      header: "GIÁ",
      width: "w-24",
      render: (product) => (
        <div
          className="text-sm font-medium truncate title max-w-[70px]"
          title={
            product.price ? `${product.price.toLocaleString("vi-VN")} ₫` : "0đ"
          }
        >
          {product.price ? `${product.price.toLocaleString("vi-VN")} ₫` : "0đ"}
        </div>
      ),
    },
    {
      key: "quantity",
      header: "SỐ LƯỢNG",
      width: "w-32",
      render: (product) => {
        const isSelected = localSelectedProducts.some(
          (p) => p.productId === product.id
        );
        const quantity = getProductQuantity(product.id);
        const isValidQuantity = isQuantityValid(quantity);

        return (
          <div>
            <Input
              type="number"
              placeholder="Nhập"
              value={isSelected ? quantity : ""}
              onChange={(e) => handleQuantityChange(product.id, e.target.value)}
              disabled={!isSelected}
              className={`w-20 ${!isValidQuantity && isSelected ? "border-red-500" : ""}`}
              min="0"
            />
            {!isValidQuantity && isSelected && (
              <div className="text-red-500 text-xs mt-1">Số không hợp lệ</div>
            )}
          </div>
        );
      },
    },
  ];

  const filters: FilterOption[] = [
    {
      key: "productType",
      label: "Loại sản phẩm",
      options: productTypes.map((type) => ({
        label: type.displayAs || type.label,
        value: type.value,
        disabled:
          type.value === "COMBO" ||
          type.value === "Combo" ||
          type.value === "combo",
      })),
      placeholder: "Loại sản phẩm",
      searchPlaceholder: "Tìm loại sản phẩm...",
      emptyMessage: "Không có loại sản phẩm phù hợp",
      defaultValue:
        productTypes.find(
          (type) =>
            type.value === "PRODUCT" ||
            type.value === "Product" ||
            type.value === "product"
        )?.value || productTypes[0]?.value, // Default to PRODUCT
    },
  ];

  const searchKeys: (keyof ChildProduct)[] = ["name", "productCode", "sku"];

  const filterKeys = {
    productType: "productType" as keyof ChildProduct,
  };

  const handleConfirm = (items: SelectedItem[]) => {
    const selectedProducts: SelectedChildProduct[] = items.map((item) => {
      const p = productById[item.id];
      return {
        productId: item.id,
        quantity: item.quantity || 1,
        ...(p ? { name: p.name, productCode: p.productCode, sku: p.sku, image: p.image } : {}),
      } as any;
    });
    onSelectedProductsChange(selectedProducts);
    onConfirm(selectedProducts);
  };

  return (
    <DataTableModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="THÊM LIÊN KẾT SẢN PHẨM CON"
      description={
        <div className="space-y-2">
          <p>
            Bạn có thể thêm liên kết sản phẩm con cho sản phẩm &quot;
            {parentProductName}&quot;
          </p>
        </div>
      }
      modalClassName="max-w-5xl w-[90vw]"
      data={products}
      columns={columns}
      filters={filters}
      selectedItems={selectedItems}
      onSelectedItemsChange={handleSelectedItemsChange}
      loading={loading}
      searchPlaceholder="Tìm kiếm"
      getItemId={(product) => product.id}
      searchKeys={searchKeys}
      filterKeys={filterKeys}
      useExternalPagination={useExternalPagination}
      onSearch={onSearch}
      onFilter={onFilter}
      currentSearch={currentSearch}
      currentFilters={currentFilters}
      total={total}
      currentPage={currentPage}
      pageSize={pageSize}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
    />
  );
}
