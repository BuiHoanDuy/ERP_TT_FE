import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { BarcodeGenerator } from "./barcode-generator";
import { ProductEntity } from "@/types/product";
import { toast } from "sonner";

interface LabelContent {
  productName: boolean;
  barcode: boolean;
  price: boolean;
  priceWithCurrency: boolean;
  priceWithUnit: boolean;
  width: boolean;
  storeName: boolean;
}

interface LabelSize {
  type: "2-label" | "3-label" | "a4" | "a5";
  name: string;
  width: number;
  height: number;
  labelsPerSheet: number;
}

const LABEL_SIZES: LabelSize[] = [
  {
    type: "2-label",
    name: "Khổ 72x22 mm",
    width: 72,
    height: 22,
    labelsPerSheet: 2,
  },
  {
    type: "2-label",
    name: "Khổ 74x22 mm",
    width: 74,
    height: 22,
    labelsPerSheet: 2,
  },
  {
    type: "3-label",
    name: "110 x 22 mm",
    width: 110,
    height: 22,
    labelsPerSheet: 3,
  },
  {
    type: "a4",
    name: "Tomy No.145 - 65 tem",
    width: 210,
    height: 297,
    labelsPerSheet: 65,
  },
  {
    type: "a4",
    name: "Tomy No.146 - 180 tem",
    width: 210,
    height: 297,
    labelsPerSheet: 180,
  },
  {
    type: "a4",
    name: "Tomy No.138 - 100 tem",
    width: 210,
    height: 297,
    labelsPerSheet: 100,
  },
  {
    type: "a5",
    name: "Tomy No.108 - 40 tem",
    width: 148,
    height: 210,
    labelsPerSheet: 40,
  },
];

interface LabelPrinterProps {
  products: ProductEntity[];
  onClose?: () => void;
}

export const LabelPrinter: React.FC<LabelPrinterProps> = ({
  products,
  onClose,
}) => {
  const [selectedProducts, setSelectedProducts] =
    useState<ProductEntity[]>(products);
  const [labelContent, setLabelContent] = useState<LabelContent>({
    productName: true,
    barcode: true,
    price: true,
    priceWithCurrency: true,
    priceWithUnit: false,
    width: true,
    storeName: false,
  });
  const [selectedSize, setSelectedSize] = useState<LabelSize>(LABEL_SIZES[0]);
  const [storeName, setStoreName] = useState("Cửa hàng của tôi");
  const [quantity, setQuantity] = useState(1);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (!printRef.current) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error(
        "Không thể mở cửa sổ in. Vui lòng kiểm tra cài đặt trình duyệt."
      );
      return;
    }

    const printContent = printRef.current.innerHTML;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>In tem sản phẩm</title>
          <style>
            body { 
              margin: 0; 
              padding: 10px; 
              font-family: Arial, sans-serif; 
              font-size: 12px;
            }
            .label-container {
              display: flex;
              flex-wrap: wrap;
              gap: 2px;
            }
            .label {
              border: 1px solid #ccc;
              padding: 2px;
              text-align: center;
              box-sizing: border-box;
              page-break-inside: avoid;
            }
            .product-name {
              font-weight: bold;
              margin-bottom: 2px;
              font-size: 10px;
            }
            .barcode {
              margin: 2px 0;
            }
            .price {
              font-size: 10px;
              margin-top: 2px;
            }
            .store-name {
              font-size: 8px;
              color: #666;
              margin-top: 1px;
            }
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  const generateLabels = () => {
    const labels: ProductEntity[] = [];
    for (let i = 0; i < quantity; i++) {
      selectedProducts.forEach((product) => {
        labels.push(product);
      });
    }
    return labels;
  };

  const labels = generateLabels();

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">In tem sản phẩm</h2>
        <Button onClick={onClose} variant="outline">
          Đóng
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Danh sách sản phẩm */}
        <Card>
          <CardHeader>
            <CardTitle>Danh sách sản phẩm</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {selectedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 p-2 border rounded"
                >
                  <div className="flex-1">
                    <div className="font-medium text-sm">{product.name}</div>
                    <div className="text-xs text-gray-500">
                      Mã: {product.barcode || product.productCode}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setSelectedProducts((prev) =>
                        prev.filter((p) => p.id !== product.id)
                      )
                    }
                  >
                    Xóa
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Thiết lập mẫu in tem */}
        <Card>
          <CardHeader>
            <CardTitle>Thiết lập mẫu in tem</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="productName"
                  checked={labelContent.productName}
                  onCheckedChange={(checked) =>
                    setLabelContent((prev) => ({
                      ...prev,
                      productName: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="productName">Tên sản phẩm</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="barcode"
                  checked={labelContent.barcode}
                  onCheckedChange={(checked) =>
                    setLabelContent((prev) => ({
                      ...prev,
                      barcode: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="barcode">Mã Barcode</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="price"
                  checked={labelContent.price}
                  onCheckedChange={(checked) =>
                    setLabelContent((prev) => ({
                      ...prev,
                      price: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="price">Giá bán</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="priceWithCurrency"
                  checked={labelContent.priceWithCurrency}
                  onCheckedChange={(checked) =>
                    setLabelContent((prev) => ({
                      ...prev,
                      priceWithCurrency: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="priceWithCurrency">
                  Giá kèm đơn vị tiền VNĐ
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="priceWithUnit"
                  checked={labelContent.priceWithUnit}
                  onCheckedChange={(checked) =>
                    setLabelContent((prev) => ({
                      ...prev,
                      priceWithUnit: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="priceWithUnit">Giá kèm đơn vị tính</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="width"
                  checked={labelContent.width}
                  onCheckedChange={(checked) =>
                    setLabelContent((prev) => ({
                      ...prev,
                      width: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="width">Khổ rộng</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="storeName"
                  checked={labelContent.storeName}
                  onCheckedChange={(checked) =>
                    setLabelContent((prev) => ({
                      ...prev,
                      storeName: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="storeName">Tên cửa hàng</Label>
              </div>
            </div>

            {/* Preview */}
            <div className="mt-4">
              <Label className="text-sm font-medium">Xem trước</Label>
              <div className="mt-2 border-2 border-dashed border-gray-300 p-4 rounded">
                {selectedProducts.length > 0 && (
                  <div className="text-center">
                    {labelContent.productName && (
                      <div className="font-bold text-sm mb-1">
                        {selectedProducts[0].name}
                      </div>
                    )}
                    {labelContent.barcode && selectedProducts[0].barcode && (
                      <div className="mb-1">
                        <BarcodeGenerator
                          value={selectedProducts[0].barcode}
                          width={1.5}
                          height={30}
                          fontSize={8}
                          margin={2}
                        />
                      </div>
                    )}
                    {labelContent.price && <div className="text-sm">0 VND</div>}
                    {labelContent.storeName && (
                      <div className="text-xs text-gray-500 mt-1">
                        {storeName}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chọn khổ in và giấy in */}
        <Card>
          <CardHeader>
            <CardTitle>Chọn khổ in và giấy in</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Khổ 2 tem</Label>
                <RadioGroup
                  value={selectedSize.name}
                  onValueChange={(value) => {
                    const size = LABEL_SIZES.find((s) => s.name === value);
                    if (size) setSelectedSize(size);
                  }}
                >
                  {LABEL_SIZES.filter((s) => s.type === "2-label").map(
                    (size) => (
                      <div
                        key={size.name}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem value={size.name} id={size.name} />
                        <Label htmlFor={size.name}>{size.name}</Label>
                      </div>
                    )
                  )}
                </RadioGroup>
              </div>

              <div>
                <Label className="text-sm font-medium">Khổ 3 tem</Label>
                <RadioGroup
                  value={selectedSize.name}
                  onValueChange={(value) => {
                    const size = LABEL_SIZES.find((s) => s.name === value);
                    if (size) setSelectedSize(size);
                  }}
                >
                  {LABEL_SIZES.filter((s) => s.type === "3-label").map(
                    (size) => (
                      <div
                        key={size.name}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem value={size.name} id={size.name} />
                        <Label htmlFor={size.name}>{size.name}</Label>
                      </div>
                    )
                  )}
                </RadioGroup>
              </div>

              <div>
                <Label className="text-sm font-medium">Khổ giấy A4</Label>
                <RadioGroup
                  value={selectedSize.name}
                  onValueChange={(value) => {
                    const size = LABEL_SIZES.find((s) => s.name === value);
                    if (size) setSelectedSize(size);
                  }}
                >
                  {LABEL_SIZES.filter((s) => s.type === "a4").map((size) => (
                    <div
                      key={size.name}
                      className="flex items-center space-x-2"
                    >
                      <RadioGroupItem value={size.name} id={size.name} />
                      <Label htmlFor={size.name}>{size.name}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label className="text-sm font-medium">Khổ giấy A5</Label>
                <RadioGroup
                  value={selectedSize.name}
                  onValueChange={(value) => {
                    const size = LABEL_SIZES.find((s) => s.name === value);
                    if (size) setSelectedSize(size);
                  }}
                >
                  {LABEL_SIZES.filter((s) => s.type === "a5").map((size) => (
                    <div
                      key={size.name}
                      className="flex items-center space-x-2"
                    >
                      <RadioGroupItem value={size.name} id={size.name} />
                      <Label htmlFor={size.name}>{size.name}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div>
                <Label htmlFor="quantity" className="text-sm font-medium">
                  Số lượng bộ tem
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="mt-1"
                />
              </div>

              {labelContent.storeName && (
                <div>
                  <Label htmlFor="storeName" className="text-sm font-medium">
                    Tên cửa hàng
                  </Label>
                  <Input
                    id="storeName"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="mt-1"
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lưu ý */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Lưu ý</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              • Trong trường hợp mã barcode in ra không đọc được, vui lòng sử
              dụng mẫu giấy lớn hơn hoặc rút ngắn mã barcode của sản phẩm.
            </p>
            <p>
              • Các mã barcode in ra khó đọc bao gồm barcode có chứa ký tự đặc
              biệt (@^,~/~) hoặc tiếng việt có dấu hoặc đòi quá 15 ký tự. Bạn
              cần điều chỉnh các mã này trước khi in.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Nút in */}
      <div className="flex justify-center mt-6">
        <Button onClick={handlePrint} size="lg" className="px-8">
          In tem
        </Button>
      </div>

      {/* Nội dung in (ẩn) */}
      <div ref={printRef} className="hidden">
        <div className="label-container">
          {labels.map((product, index) => (
            <div
              key={index}
              className="label"
              style={{
                width: `${selectedSize.width}mm`,
                height: `${selectedSize.height}mm`,
              }}
            >
              {labelContent.productName && (
                <div className="product-name">{product.name}</div>
              )}
              {labelContent.barcode && product.barcode && (
                <div className="barcode">
                  <BarcodeGenerator
                    value={product.barcode}
                    width={1}
                    height={20}
                    fontSize={6}
                    margin={1}
                  />
                </div>
              )}
              {labelContent.price && <div className="price">0 VND</div>}
              {labelContent.storeName && (
                <div className="store-name">{storeName}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
