"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductEntity } from "@/types/product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { useGetProductsQuery } from "@/store/features/product/productApi";
import { useGetAllDepartmentsTreeQuery } from "@/store/features/department/departmentApi";
import { useGetLatestProductPriceQuery } from "@/store/features/productPrice/productPriceApi";

import { SORT_BY, SORT_DIRECTION } from "@/constants/page-list";
import { BarcodeGenerator } from "@/components/barcode-generator";
import { FormCombobox } from "@/components/ui/combobox";
import { Search, X, ArrowLeft, Download, Printer } from "lucide-react";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SelectedProduct extends ProductEntity {
  quantity: number;
  unitPrice: number;
  customPrice?: number;
  originalPrice?: number;
}

const ProductPriceManager = React.memo(function ProductPriceManager({
  productId,
  applyFor,
  onPriceLoaded,
}: {
  productId: string;
  applyFor: string;
  onPriceLoaded: (productId: string, price: number) => void;
}) {
  const {
    data: priceData,
    isLoading,
    error,
  } = useGetLatestProductPriceQuery({
    productId,
    applyFor,
  });

  useEffect(() => {
    if (priceData?.data && !isLoading && !error) {
      const price =
        priceData.data.UnitPriceAT || priceData.data.UnitPriceBT || 0;
      onPriceLoaded(productId, price);
    }
  }, [priceData, isLoading, error, productId, onPriceLoaded]);

  return null;
});

export default function PrintLabelsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>(
    []
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStore, setSelectedStore] = useState("");
  const [selectedPrice, setSelectedPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const [productPrices, setProductPrices] = useState<Record<string, number>>(
    {}
  );

  const [labelSettings, setLabelSettings] = useState({
    showProductName: true,
    showBarcode: false,
    showPrice: true,
    showVNDUnit: true,
    showUOM: false,
    showWideFormat: true,
    showStoreName: false,
  });

  const [labelSize, setLabelSize] = useState("72x22");

  const { data: productsResponse, isLoading: isInitialLoading } =
    useGetProductsQuery({
      search: searchTerm,
      pageNum: currentPage,
      pageSize: 20,
      sortBy: SORT_BY.CREATED_ON,
      sortDirection: SORT_DIRECTION.DESC,
    });

  const products = useMemo(
    () => productsResponse?.data || [],
    [productsResponse?.data]
  );

  const { data: departmentsResponse } = useGetAllDepartmentsTreeQuery();

  const departments =
    departmentsResponse?.data?.filter((dept) => dept.level === 1) || [];

  const departmentOptions = departments.map((dept) => ({
    value: dept.id,
    label: dept.name,
  }));

  const { data: saleChannelData } = useGetCodesbyTypeQuery({ type: "SaleChannel" });
  const saleChannelOptions = useMemo(
    () =>
      (saleChannelData?.data || []).map((c: any) => ({
        label: c.DisplayAs || c.Value || c.Code,
        value: c.Code,
      })),
    [saleChannelData]
  );

  useEffect(() => {
    if (!selectedPrice && saleChannelOptions.length > 0) {
      setSelectedPrice(saleChannelOptions[0].value);
    }
  }, [saleChannelOptions, selectedPrice]);

  const applyFor = useMemo(() => {
    return selectedPrice || "Offline";
  }, [selectedPrice]);

  const handlePriceLoaded = useCallback((productId: string, price: number) => {
    setProductPrices((prev) => ({
      ...prev,
      [productId]: price,
    }));

    setSelectedProducts((prev) =>
      prev.map((product) =>
        product.id === productId
          ? { ...product, unitPrice: price, originalPrice: price }
          : product
      )
    );
  }, []);

  const ProductPriceDisplay = React.memo(function ProductPriceDisplay({
    productId,
  }: {
    productId: string;
  }) {
    const {
      data: priceData,
      isLoading,
      error,
    } = useGetLatestProductPriceQuery({
      productId,
      applyFor,
    });

    if (isLoading) {
      return (
        <div className="text-sm text-center text-gray-500">Đang tải...</div>
      );
    }

    if (error || !priceData?.data) {
      return (
        <div className="text-sm text-center text-red-500">Chưa có giá</div>
      );
    }

    const price = priceData.data.UnitPriceAT || priceData.data.UnitPriceBT || 0;
    return (
      <div className="text-sm font-medium text-center">
        {price > 0 ? `${price.toLocaleString("vi-VN")} ₫` : "Chưa có giá"}
      </div>
    );
  });

  useEffect(() => {
    setCurrentPage(1);
    setHasMore(true);
  }, [searchTerm]);

  useEffect(() => {
    if (productsResponse) {
      setHasMore(products.length === 20);
    }
  }, [productsResponse, products.length]);

  const loadMoreProducts = async () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    try {
      setCurrentPage((prev) => prev + 1);
    } catch (error) {
      console.error("Error loading more products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const newProductId = searchParams.get("newProductId");
    const newProductBarcode = searchParams.get("newProductBarcode");
    const newProductName = searchParams.get("newProductName");

    if (
      newProductId &&
      newProductBarcode &&
      newProductName &&
      products.length > 0
    ) {
      const newProduct = products.find((p) => p.id === newProductId);

      if (newProduct) {
        const selectedProduct: SelectedProduct = {
          ...newProduct,
          quantity: 1,
          unitPrice: productPrices[newProductId] || 0,
        };
        setSelectedProducts([selectedProduct]);

        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete("newProductId");
        newUrl.searchParams.delete("newProductBarcode");
        newUrl.searchParams.delete("newProductName");
        router.replace(newUrl.pathname);
      }
    }
  }, [searchParams, router, products, productPrices]);

  const handleAddProduct = useCallback(
    (product: ProductEntity) => {
      const existingProduct = selectedProducts.find((p) => p.id === product.id);
      if (existingProduct) {
        toast.warning("Sản phẩm đã được thêm vào danh sách");
        return;
      }

      const selectedProduct: SelectedProduct = {
        ...product,
        quantity: 1,
        unitPrice: productPrices[product.id] || 0,
      };
      setSelectedProducts((prev) => [...prev, selectedProduct]);

      toast.success(`Đã thêm "${product.name}" vào danh sách in tem`);
    },
    [selectedProducts, productPrices]
  );

  const handleRemoveProduct = useCallback((productId: string) => {
    setSelectedProducts((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const handleQuantityChange = useCallback(
    (productId: string, quantity: number) => {
      setSelectedProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, quantity: Math.max(1, quantity) } : p
        )
      );
    },
    []
  );

  const handleCustomPriceChange = useCallback(
    (productId: string, customPrice: number) => {
      setSelectedProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, customPrice: customPrice > 0 ? customPrice : undefined }
            : p
        )
      );
    },
    []
  );

  const handlePrint = useCallback(() => {
    if (selectedProducts.length === 0) {
      toast.error("Vui lòng chọn ít nhất một sản phẩm để in tem");
      return;
    }

    const printContent = selectedProducts.map((product) => {
      const labelContent = [];
      if (labelSettings.showProductName) labelContent.push(product.name);

      if (labelSettings.showPrice) {
        const originalPrice =
          productPrices[product.id] || product.unitPrice || 0;
        const customPrice = product.customPrice;
        const displayPrice = customPrice || originalPrice;

        let priceText = "";
        if (customPrice && customPrice !== originalPrice) {
          priceText = `<span style="text-decoration: line-through; color: #999;">${originalPrice.toLocaleString("vi-VN")}</span> ${displayPrice.toLocaleString("vi-VN")}`;
        } else {
          priceText =
            displayPrice > 0 ? `${displayPrice.toLocaleString("vi-VN")}` : "0";
        }

        if (labelSettings.showVNDUnit) priceText += " VND";
        if (labelSettings.showUOM && product.uom)
          priceText += `-${product.uom}`;
        labelContent.push(priceText);
      }

      if (labelSettings.showStoreName && selectedStore) {
        const selectedDepartment = departments.find(
          (dept) => dept.id === selectedStore
        );
        if (selectedDepartment) {
          labelContent.push(selectedDepartment.name);
        }
      }
      if (labelSettings.showBarcode) labelContent.push(product.barcode);
      return {
        product,
        content: labelContent.join(" | "),
        quantity: product.quantity,
        price: productPrices[product.id] || product.unitPrice || 0,
      };
    });

    const getPageConfig = () => {
      const baseConfig = (() => {
        switch (labelSize) {
          case "72x22":
            return {
              pageSize: "A4",
              labelWidth: "72mm",
              labelHeight: "22mm",
              margin: "2mm",
              fontSize: "8px",
              columns: 2,
              rows: 10,
              labelsPerPage: 20,
            };
          case "74x22":
            return {
              pageSize: "A4",
              labelWidth: "74mm",
              labelHeight: "22mm",
              margin: "2mm",
              fontSize: "8px",
              columns: 2,
              rows: 10,
              labelsPerPage: 20,
            };
          case "110x22":
            return {
              pageSize: "A4",
              labelWidth: "110mm",
              labelHeight: "22mm",
              margin: "2mm",
              fontSize: "9px",
              columns: 1,
              rows: 10,
              labelsPerPage: 10,
            };
          case "tomy145":
            return {
              pageSize: "A4",
              labelWidth: "65mm",
              labelHeight: "25mm",
              margin: "3mm",
              fontSize: "10px",
              columns: 3,
              rows: 22,
              labelsPerPage: 65,
            };
          case "tomy146":
            return {
              pageSize: "A4",
              labelWidth: "45mm",
              labelHeight: "20mm",
              margin: "2mm",
              fontSize: "8px",
              columns: 4,
              rows: 45,
              labelsPerPage: 180,
            };
          case "tomy138":
            return {
              pageSize: "A4",
              labelWidth: "55mm",
              labelHeight: "22mm",
              margin: "2.5mm",
              fontSize: "9px",
              columns: 3,
              rows: 33,
              labelsPerPage: 100,
            };
          case "tomy108":
            return {
              pageSize: "A5",
              labelWidth: "60mm",
              labelHeight: "25mm",
              margin: "3mm",
              fontSize: "10px",
              columns: 2,
              rows: 20,
              labelsPerPage: 40,
            };
          default:
            return {
              pageSize: "A4",
              labelWidth: "72mm",
              labelHeight: "22mm",
              margin: "2mm",
              fontSize: "8px",
              columns: 2,
              rows: 10,
              labelsPerPage: 20,
            };
        }
      })();

      if (labelSettings.showWideFormat) {
        return {
          ...baseConfig,
          fontSize: `${parseInt(baseConfig.fontSize) + 2}px`,
          labelHeight: `${parseInt(baseConfig.labelHeight) + 2}mm`,
        };
      }

      return baseConfig;
    };

    const pageConfig = getPageConfig();

    const generateLabelsHTML = () => {
      const allLabels: typeof printContent = [];
      printContent.forEach((item) => {
        for (let i = 0; i < item.quantity; i++) {
          allLabels.push(item);
        }
      });

      const labelsPerPage = pageConfig.labelsPerPage;
      const pages = Math.ceil(allLabels.length / labelsPerPage);

      let html = "";
      for (let page = 0; page < pages; page++) {
        const startIndex = page * labelsPerPage;
        const endIndex = Math.min(startIndex + labelsPerPage, allLabels.length);
        const pageLabels = allLabels.slice(startIndex, endIndex);

        html +=
          '<div class="label-container" style="page-break-after: ' +
          (page < pages - 1 ? "always" : "avoid") +
          ';">';
        pageLabels.forEach((item, index) => {
          html += '<div class="label">';
          item.content.split(" | ").forEach((text: string) => {
            html += '<div class="label-content">' + text + "</div>";
          });
          html += '<div class="barcode">';
          html +=
            '<svg id="barcode-' +
            item.product.id +
            "-" +
            page +
            "-" +
            index +
            '"></svg>';
          html += "</div>";
          html += "</div>";
        });
        html += "</div>";
      }
      return html;
    };

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>In tem sản phẩm - ${labelSize}</title>
          <style>
            @page {
              size: ${pageConfig.pageSize};
              margin: ${pageConfig.margin};
            }
            
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 0;
              font-size: ${pageConfig.fontSize};
            }
            
            .label-container {
              display: grid;
              grid-template-columns: repeat(${pageConfig.columns}, 1fr);
              grid-template-rows: repeat(${pageConfig.rows}, ${pageConfig.labelHeight});
              gap: ${pageConfig.margin};
              padding: ${pageConfig.margin};
              width: 100%;
              height: 100%;
            }
            
            .label { 
              border: 1px solid #000; 
              padding: 4px; 
              text-align: center;
              font-size: ${pageConfig.fontSize};
              height: ${pageConfig.labelHeight};
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              page-break-inside: avoid;
              box-sizing: border-box;
            }
            
            .label-content {
              margin-bottom: 2px;
            }
            
            .barcode { 
              margin: 2px 0;
              max-width: 100%;
              height: auto;
            }
            
            .barcode svg {
              max-width: 100%;
              height: auto;
            }
            
            @media print {
              .no-print { display: none; }
              body { margin: 0; padding: 0; }
              .label { border: 1px solid #000; }
            }
            
            @media screen {
              .label { border: 1px dashed #ccc; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="padding: 20px; background: #f5f5f5;">
            <h2>Xem trước tem in - Khổ: ${labelSize}</h2>
            <p>Khổ giấy: ${pageConfig.pageSize} | Kích thước tem: ${pageConfig.labelWidth} x ${pageConfig.labelHeight}</p>
            <button onclick="window.print()" style="padding: 10px 20px; margin: 10px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">In tem</button>
            <button onclick="window.close()" style="padding: 10px 20px; margin: 10px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">Đóng</button>
          </div>
          
          ${generateLabelsHTML()}
          
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          <script>
            // Tạo barcode cho tất cả tem
            const barcodeElements = document.querySelectorAll('[id^="barcode-"]');
            barcodeElements.forEach((element, index) => {
              const productIndex = Math.floor(index / ${printContent.reduce((sum, item) => sum + item.quantity, 0)});
              const product = ${JSON.stringify(printContent)}[productIndex];
              if (product) {
                JsBarcode(element, product.product.barcode || product.product.productCode || "123456789", {
                  format: "CODE128",
                  width: 1,
                  height: 20,
                  displayValue: false,
                  fontSize: 8,
                  margin: 1
                });
              }
            });
          </script>
        </body>
        </html>
      `);
      printWindow.document.close();
    }
  }, [
    selectedProducts,
    labelSettings,
    selectedStore,
    labelSize,
    departments,
    productPrices,
  ]);

  const handleExport = useCallback(() => {
    if (selectedProducts.length === 0) {
      toast.error("Không có sản phẩm nào để xuất");
      return;
    }

    const csvContent = [
      ["STT", "Mã sản phẩm", "Tên sản phẩm", "Mã vạch", "Số lượng", "Đơn giá"],
      ...selectedProducts.map((product, index) => [
        index + 1,
        product.productCode || "",
        product.name,
        product.barcode || "",
        product.quantity,
        productPrices[product.id] || product.unitPrice || 0,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "danh_sach_in_tem.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [selectedProducts, productPrices]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hidden components để fetch giá cho tất cả selected products */}
      {selectedProducts.map((product) => (
        <ProductPriceManager
          key={product.id}
          productId={product.id}
          applyFor={applyFor}
          onPriceLoaded={handlePriceLoaded}
        />
      ))}

      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => router.push("/sale/product-management/product-list")}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại danh sách sản phẩm
          </Button>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() =>
                router.push("/sale/product-management/product-list")
              }
            >
              Thoát
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Xuất file
            </Button>
            <Button
              onClick={handlePrint}
              disabled={selectedProducts.length === 0}
            >
              <Printer className="w-4 h-4 mr-2" />
              In mã vạch
            </Button>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="w-40">
            <FormCombobox
              value={selectedStore}
              onChange={(value) =>
                setSelectedStore(Array.isArray(value) ? value[0] || "" : value)
              }
              options={departmentOptions}
              placeholder="Chọn chi nhánh"
              searchPlaceholder="Tìm chi nhánh..."
              emptyMessage="Không tìm thấy chi nhánh"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">Loại giá:</Label>
            <Select value={selectedPrice} onValueChange={setSelectedPrice}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {saleChannelOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Tìm theo tên, mã SKU, hoặc quét mã Barcode...(F3)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Product Selection - Full Width */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Danh sách sản phẩm cần in tem</CardTitle>
              <CardTitle className="mr-18">Số lượng</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {/* Selected Products Table */}
            <div className="max-h-64 overflow-y-auto space-y-2 mb-6 border rounded-lg p-2">
              {/* Table Header */}
              <div className="grid grid-cols-5 gap-4 mb-2 text-sm font-medium text-gray-600 p-2">
                <div className="text-left">STT</div>
                <div className="text-left">SẢN PHẨM</div>
                <div className="text-center">SỐ LƯỢNG</div>
                <div className="text-center">GIÁ / GIÁ MỚI</div>
                <div className="text-center">THAO TÁC</div>
              </div>

              {selectedProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="grid grid-cols-5 gap-4 p-3 border rounded-lg bg-white items-center"
                >
                  <div className="text-sm text-gray-600 text-left">
                    {index + 1}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                      {product.thumbnailUrl ? (
                        <img
                          src={product.thumbnailUrl}
                          alt={product.name}
                          className="w-full h-full object-contain rounded"
                        />
                      ) : (
                        <div className="text-gray-400 text-xs">IMG</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">
                        {product.name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {product.barcode || product.productCode}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <Input
                      type="number"
                      value={product.quantity}
                      onChange={(e) =>
                        handleQuantityChange(
                          product.id,
                          parseInt(e.target.value) || 1
                        )
                      }
                      min="1"
                      className="text-center w-20"
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ProductPriceDisplay productId={product.id} />
                    <div className="flex items-center gap-1">
                      <Input
                        placeholder="Giá mới"
                        value={product.customPrice || ""}
                        onChange={(e) =>
                          handleCustomPriceChange(
                            product.id,
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="text-center w-24 h-6 text-xs"
                      />
                      {product.customPrice &&
                        product.customPrice !==
                          (productPrices[product.id] || product.unitPrice) && (
                          <div className="text-xs text-gray-500">
                            <span className="line-through">
                              {(
                                productPrices[product.id] ||
                                product.unitPrice ||
                                0
                              ).toLocaleString("vi-VN")}
                            </span>
                          </div>
                        )}
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveProduct(product.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}

              {/* Empty state */}
              {selectedProducts.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">📄</div>
                  <p>Chưa có sản phẩm nào được chọn</p>
                  <p className="text-sm mt-1">
                    Tìm kiếm và chọn sản phẩm từ danh sách bên dưới
                  </p>
                </div>
              )}
            </div>

            {/* Available Products - Full Height */}
            <div>
              <h3 className="font-medium mb-3">Sản phẩm có sẵn</h3>
              <div className="h-96 overflow-y-auto space-y-2 border rounded-lg p-2">
                {/* Loading state */}
                {isInitialLoading && currentPage === 1 && (
                  <div className="text-center py-8 text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                    <p>Đang tải sản phẩm...</p>
                  </div>
                )}

                {/* Products list */}
                {products
                  .filter(
                    (product) =>
                      !selectedProducts.find(
                        (selected) => selected.id === product.id
                      )
                  )
                  .map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 p-2 border rounded hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleAddProduct(product)}
                    >
                      <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                        {product.thumbnailUrl ? (
                          <img
                            src={product.thumbnailUrl}
                            alt={product.name}
                            className="w-full h-full object-contain rounded"
                          />
                        ) : (
                          <div className="text-gray-400 text-xs">IMG</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">
                          {product.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {product.productCode} | {product.barcode}
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Thêm
                      </Button>
                    </div>
                  ))}

                {/* Load more button */}
                {hasMore && (
                  <div className="text-center py-4">
                    <Button
                      variant="outline"
                      onClick={loadMoreProducts}
                      disabled={isLoading}
                      className="w-full"
                    >
                      {isLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
                          Đang tải...
                        </>
                      ) : (
                        "Tải thêm sản phẩm"
                      )}
                    </Button>
                  </div>
                )}

                {/* Empty state for available products */}
                {!isInitialLoading &&
                  products.filter(
                    (product) =>
                      !selectedProducts.find(
                        (selected) => selected.id === product.id
                      )
                  ).length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <div className="text-4xl mb-2">🔍</div>
                      <p>Không tìm thấy sản phẩm nào</p>
                      <p className="text-sm mt-1">
                        Thử thay đổi từ khóa tìm kiếm
                      </p>
                    </div>
                  )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Print Settings - Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Label Template Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Thiết lập mẫu in tem</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="showProductName"
                    checked={labelSettings.showProductName}
                    onCheckedChange={(checked) =>
                      setLabelSettings((prev) => ({
                        ...prev,
                        showProductName: !!checked,
                      }))
                    }
                  />
                  <Label htmlFor="showProductName">Tên sản phẩm</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="showBarcode"
                    checked={labelSettings.showBarcode}
                    onCheckedChange={(checked) =>
                      setLabelSettings((prev) => ({
                        ...prev,
                        showBarcode: !!checked,
                      }))
                    }
                  />
                  <Label htmlFor="showBarcode">Mã Barcode</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="showPrice"
                    checked={labelSettings.showPrice}
                    onCheckedChange={(checked) =>
                      setLabelSettings((prev) => ({
                        ...prev,
                        showPrice: !!checked,
                      }))
                    }
                  />
                  <Label htmlFor="showPrice">Giá bán</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="showVNDUnit"
                    checked={labelSettings.showVNDUnit}
                    onCheckedChange={(checked) =>
                      setLabelSettings((prev) => ({
                        ...prev,
                        showVNDUnit: !!checked,
                      }))
                    }
                  />
                  <Label htmlFor="showVNDUnit">Giá kèm đơn vị tiền VNĐ</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="showUOM"
                    checked={labelSettings.showUOM}
                    onCheckedChange={(checked) =>
                      setLabelSettings((prev) => ({
                        ...prev,
                        showUOM: !!checked,
                      }))
                    }
                  />
                  <Label htmlFor="showUOM">Giá kèm đơn vị tính</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="showWideFormat"
                    checked={labelSettings.showWideFormat}
                    onCheckedChange={(checked) =>
                      setLabelSettings((prev) => ({
                        ...prev,
                        showWideFormat: !!checked,
                      }))
                    }
                  />
                  <Label htmlFor="showWideFormat">Khổ rộng</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="showStoreName"
                    checked={labelSettings.showStoreName}
                    onCheckedChange={(checked) =>
                      setLabelSettings((prev) => ({
                        ...prev,
                        showStoreName: !!checked,
                      }))
                    }
                  />
                  <Label htmlFor="showStoreName">Tên cửa hàng</Label>
                </div>
              </div>

              {/* Barcode Preview */}
              <div className="mt-4 p-3 border-2 border-dashed border-gray-300 rounded-lg">
                <div className="text-center text-sm">
                  <div className="font-medium mb-2">Barcode</div>
                  <div className="mb-2 flex items-center justify-center">
                    <BarcodeGenerator
                      value="123456789"
                      width={1.5}
                      height={30}
                      fontSize={8}
                      margin={2}
                    />
                  </div>
                  <div className="text-xs">######</div>
                  <div className="text-xs">
                    {selectedProducts.length > 0
                      ? (() => {
                          const product = selectedProducts[0];
                          const originalPrice = productPrices[product.id] || 0;
                          const customPrice = product.customPrice;
                          const displayPrice = customPrice || originalPrice;

                          if (customPrice && customPrice !== originalPrice) {
                            return (
                              <div>
                                <span className="line-through text-gray-500">
                                  {originalPrice.toLocaleString("vi-VN")}
                                </span>
                                <br />
                                <span className="text-red-600 font-medium">
                                  {displayPrice.toLocaleString("vi-VN")} ₫
                                </span>
                              </div>
                            );
                          }
                          return `${displayPrice.toLocaleString("vi-VN")} ₫`;
                        })()
                      : "0 ₫"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Print Size and Paper Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Chọn khổ in và giấy in</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup value={labelSize} onValueChange={setLabelSize}>
                <div className="space-y-4">
                  {/* Khổ 2 tem */}
                  <div>
                    <h4 className="font-medium mb-2">Khổ 2 tem</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="72x22" id="72x22" />
                        <Label htmlFor="72x22">Khổ 72x22 mm</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="74x22" id="74x22" />
                        <Label htmlFor="74x22">Khổ 74x22 mm</Label>
                      </div>
                    </div>
                  </div>

                  {/* Khổ 3 tem */}
                  <div>
                    <h4 className="font-medium mb-2">Khổ 3 tem</h4>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="110x22" id="110x22" />
                      <Label htmlFor="110x22">110 x 22 mm</Label>
                    </div>
                  </div>

                  {/* Khổ giấy A4 */}
                  <div>
                    <h4 className="font-medium mb-2">Khổ giấy A4</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tomy145" id="tomy145" />
                        <Label htmlFor="tomy145">Tomy No.145 - 65 tem</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tomy146" id="tomy146" />
                        <Label htmlFor="tomy146">Tomy No.146 - 180 tem</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tomy138" id="tomy138" />
                        <Label htmlFor="tomy138">Tomy No.138 - 100 tem</Label>
                      </div>
                    </div>
                  </div>

                  {/* Khổ giấy A5 */}
                  <div>
                    <h4 className="font-medium mb-2">Khổ giấy A5</h4>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="tomy108" id="tomy108" />
                      <Label htmlFor="tomy108">Tomy No.108 - 40 tem</Label>
                    </div>
                  </div>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Lưu ý:</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                <p>
                  • Trong trường hợp mã barcode in ra không đọc được, vui lòng
                  sử dụng mẫu giấy lớn hơn hoặc rút ngắn mã barcode của sản
                  phẩm.
                </p>
                <p>
                  • Các mã barcode in ra khó đọc bao gồm barcode có chứa ký tự
                  đặc biệt (@^,~/~) hoặc tiếng việt có dấu hoặc đời quá 15 ký
                  tự.
                </p>
                <p>• Bạn cần điều chỉnh các mã này trước khi in.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="mt-8 border-t bg-white">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => router.push("/sale/product-management/product-list")}
            >
              Thoát
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Xuất file
            </Button>
            <Button onClick={handlePrint} disabled={selectedProducts.length === 0}>
              <Printer className="w-4 h-4 mr-2" />
              In mã vạch
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
