"use client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { type ChildProduct, type SelectedChildProduct } from "@/features/product-management/modals/child-product-link-modal";

interface ChildProductsSectionProps {
  isCombo?: boolean;
  selectedChildProducts: SelectedChildProduct[];
  setSelectedChildProducts: React.Dispatch<React.SetStateAction<SelectedChildProduct[]>>;
  childProducts: ChildProduct[];
  onOpenModal: () => void;
}

export function ChildProductsSection({
  isCombo = false,
  selectedChildProducts,
  setSelectedChildProducts,
  childProducts,
  onOpenModal,
}: ChildProductsSectionProps) {
  const displayedProducts = childProducts;

  return (
    <div>
      <div className="flex items-center justify-between bg-blue-50 p-3 rounded-t-lg">
        <h3 className="font-medium text-blue-900">
          THÊM LIÊN KẾT SẢN PHẨM CON
        </h3>
        <Button
          size="sm"
          variant="outline"
          onClick={onOpenModal}
          className="cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm liên kết sản phẩm con
        </Button>
      </div>
      <div className="border rounded-b-lg p-4">
        {isCombo ? (
          // Combo version with price columns
          <>
            <div className="grid grid-cols-[50px_3fr_1fr_1fr_1fr_100px] gap-4 mb-4 text-sm font-medium text-gray-600">
              <div className="text-left ml-1">STT</div>
              <div className="text-left ml-4">SẢN PHẨM</div>
              <div className="text-center">SỐ LƯỢNG</div>
              <div className="text-center">GIÁ SẢN PHẨM</div>
              <div className="text-center mr-6">THÀNH TIỀN</div>
              <div className="text-center">THAO TÁC</div>
            </div>
            {selectedChildProducts.length > 0 ? (
              <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                {selectedChildProducts.map((selected, index) => {
                  const baseProduct = displayedProducts.find(
                    (p) => p.id === selected.productId
                  );
                  const product = baseProduct || ({
                    id: selected.productId,
                    name: (selected as any).name || "",
                    productCode: (selected as any).productCode || "",
                    sku: (selected as any).sku || "",
                    image: (selected as any).image || undefined,
                    price: (selected as any).price || 0,
                  } as any);
                  return (
                    <div
                      key={index}
                      className="grid grid-cols-[50px_3fr_1fr_1fr_1fr_100px] gap-4 p-3 border rounded-lg bg-white items-center"
                    >
                      <div className="text-sm text-gray-600 text-left">
                        {index + 1}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-13 h-13 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          {product?.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-contain rounded-lg"
                            />
                          ) : (
                            <div className="text-gray-400 text-xs">
                              IMG
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 max-w-[330px]">
                          <div
                            className="font-medium truncate"
                            title={product?.name}
                          >
                            {product?.name}
                          </div>
                          <div
                            className="text-sm text-gray-500 truncate"
                            title={product?.productCode}
                          >
                            {product?.productCode}
                          </div>
                          <div
                            className="text-sm text-gray-500 truncate"
                            title={product?.sku}
                          >
                            {product?.sku}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 justify-center">
                        <button
                          className="w-6 h-6 rounded border flex items-center justify-center text-sm hover:bg-gray-50"
                          onClick={() => {
                            if (selected.quantity > 1) {
                              const updatedProducts =
                                selectedChildProducts.map((p, i) =>
                                  i === index
                                    ? { ...p, quantity: p.quantity - 1 }
                                    : p
                                );
                              setSelectedChildProducts(updatedProducts);
                            }
                          }}
                        >
                          -
                        </button>
                        <span className="text-sm font-medium min-w-[2rem] text-center">
                          {selected.quantity}
                        </span>
                        <button
                          className="w-6 h-6 rounded border flex items-center justify-center text-sm hover:bg-gray-50"
                          onClick={() => {
                            const updatedProducts =
                              selectedChildProducts.map((p, i) =>
                                i === index
                                  ? { ...p, quantity: p.quantity + 1 }
                                  : p
                              );
                            setSelectedChildProducts(updatedProducts);
                          }}
                        >
                          +
                        </button>
                      </div>

                      <div className="text-sm text-gray-600 text-center">
                        {product?.price
                          ? `${product.price.toLocaleString("vi-VN")} ₫`
                          : "0 ₫"}
                      </div>

                      <div className="text-sm font-medium text-green-600 text-center">
                        {product?.price && selected.quantity > 0
                          ? `${(product.price * selected.quantity).toLocaleString("vi-VN")} ₫`
                          : "0 ₫"}
                      </div>

                      <div className="flex justify-center">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedChildProducts((prev) =>
                              prev.filter((_, i) => i !== index)
                            );
                          }}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                        >
                          Xóa
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">📦</div>
                <p>Bạn chưa thêm sản phẩm vào combo</p>
                <p className="text-sm mt-1">
                  Hiện tại chưa có thông tin nào để hiển thị. Vui lòng
                  thêm sản phẩm vào combo
                </p>
              </div>
            )}

            {selectedChildProducts.length > 0 && (
              <div className="mt-4 flex justify-end">
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    Tổng thành tiền:
                  </div>
                  <div className="text-lg font-bold text-red-600">
                    {(() => {
                      const totalAmount = selectedChildProducts.reduce(
                        (total, selected) => {
                          const product = displayedProducts.find(
                            (p) => p.id === selected.productId
                          );
                          const price = product?.price || 0;
                          const quantity = selected.quantity || 0;
                          return total + price * quantity;
                        },
                        0
                      );
                      return `${totalAmount.toLocaleString("vi-VN")} ₫`;
                    })()}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          // Regular version without price columns
          <>
            <div className="grid grid-cols-[50px_3fr_1fr_1fr] gap-4 mb-4 text-sm font-medium text-gray-600">
              <div className="text-left">STT</div>
              <div className="ml-4 text-left">SẢN PHẨM</div>
              <div className="text-center">SỐ LƯỢNG</div>
              <div className="text-center">THAO TÁC</div>
            </div>
            {selectedChildProducts.length > 0 ? (
              <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                {selectedChildProducts.map((selected, index) => {
                  const baseProduct = childProducts.find(
                    (p) => p.id === selected.productId
                  );
                  const product = baseProduct || ({
                    id: selected.productId,
                    name: (selected as any).name || "",
                    productCode: (selected as any).productCode || "",
                    sku: (selected as any).sku || "",
                    image: (selected as any).image || undefined,
                    price: (selected as any).price || 0,
                  } as any);
                  return (
                    <div
                      key={index}
                      className="grid grid-cols-[50px_3fr_1fr_1fr] gap-4 p-3 border rounded-lg bg-white items-center"
                    >
                      <div className="text-sm text-gray-600 text-left">
                        {index + 1}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-13 h-13 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          {product?.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-contain rounded-lg"
                            />
                          ) : (
                            <div className="text-gray-400 text-xs">
                              IMG
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 max-w-[470px]">
                          <div className="font-medium truncate" title={product?.name}>
                            {product?.name}
                          </div>
                          <div className="text-sm text-gray-500 truncate" title={product?.productCode}>
                            {product?.productCode}
                          </div>
                          <div className="text-sm text-gray-500 truncate" title={product?.sku}>
                            {product?.sku}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 justify-center ml-5">
                        <button
                          className="w-6 h-6 rounded border flex items-center justify-center text-sm hover:bg-gray-50"
                          onClick={() => {
                            if (selected.quantity > 1) {
                              const updatedProducts =
                                selectedChildProducts.map((p, i) =>
                                  i === index
                                    ? { ...p, quantity: p.quantity - 1 }
                                    : p
                                );
                              setSelectedChildProducts(updatedProducts);
                            }
                          }}
                        >
                          -
                        </button>
                        <span className="text-sm font-medium min-w-[2rem] text-center">
                          {selected.quantity}
                        </span>
                        <button
                          className="w-6 h-6 rounded border flex items-center justify-center text-sm hover:bg-gray-50"
                          onClick={() => {
                            const updatedProducts =
                              selectedChildProducts.map((p, i) =>
                                i === index
                                  ? { ...p, quantity: p.quantity + 1 }
                                  : p
                              );
                            setSelectedChildProducts(updatedProducts);
                          }}
                        >
                          +
                        </button>
                      </div>

                      <div className="flex justify-center ml-8">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedChildProducts((prev) =>
                              prev.filter((_, i) => i !== index)
                            );
                          }}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                        >
                          Xóa
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">📄</div>
                <p>Bạn chưa thêm liên kết sản phẩm con</p>
                <p className="text-sm mt-1">
                  Hiện tại chưa có thông tin nào để hiển thị. Vui lòng
                  thêm liên kết sản phẩm con nếu có
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
