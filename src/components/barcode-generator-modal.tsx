import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarcodeGenerator } from "./barcode-generator";
import {
  generateEAN13Barcode,
  generateCODE128Barcode,
  validateBarcode,
  formatBarcodeForDisplay,
} from "@/utils/barcode-utils";
import { toast } from "sonner";
import { Info } from "lucide-react";
import {
  TooltipTrigger,
  TooltipContent,
  Tooltip,
} from "@radix-ui/react-tooltip";

interface BarcodeGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  productCode: string;
  sku?: string;
  existingBarcode?: string;
  onBarcodeGenerated: (barcode: string) => void;
  onCreateAndPrint?: () => void;
  productName?: string;
  isNewProduct?: boolean;
}

type BarcodeType = "auto" | "ean13" | "code128" | "custom";

export const BarcodeGeneratorModal: React.FC<BarcodeGeneratorModalProps> = ({
  isOpen,
  onClose,
  productCode,
  sku,
  existingBarcode,
  onBarcodeGenerated,
  onCreateAndPrint,
  productName = "Sản phẩm mới",
  isNewProduct = false,
}) => {
  const [barcodeType, setBarcodeType] = useState<BarcodeType>("auto");
  const [customBarcode, setCustomBarcode] = useState("");
  const [prefix, setPrefix] = useState("SP");
  const [generatedBarcode, setGeneratedBarcode] = useState("");
  const [displayFormat, setDisplayFormat] = useState<
    "none" | "spaced" | "dashed"
  >("none");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      generateBarcode();
    }
  }, [isOpen, barcodeType, prefix, existingBarcode]);

  const generateBarcode = () => {
    let newBarcode = "";

    switch (barcodeType) {
      case "auto":
        newBarcode = existingBarcode || "";
        break;
      case "ean13":
        newBarcode =
          existingBarcode || generateEAN13Barcode(sku || productCode);
        break;
      case "code128":
        newBarcode =
          existingBarcode || generateCODE128Barcode(sku || productCode, prefix);
        break;
      case "custom":
        newBarcode = customBarcode;
        break;
    }

    setGeneratedBarcode(newBarcode);
  };

  const handleRegenerate = () => {
    generateBarcode();
    toast.success("Đã tạo lại mã vạch mới");
  };

  const handleSave = () => {
    if (!generatedBarcode.trim()) {
      toast.error("Vui lòng tạo mã vạch trước khi lưu");
      return;
    }

    if (!validateBarcode(generatedBarcode)) {
      toast.error("Mã vạch không hợp lệ. Vui lòng kiểm tra lại");
      return;
    }

    onBarcodeGenerated(generatedBarcode);
    onClose();
    toast.success("Đã lưu mã vạch thành công");
  };

  const handleCreateAndPrint = async () => {
    if (!generatedBarcode.trim()) {
      toast.error("Vui lòng tạo mã vạch trước khi tạo sản phẩm");
      return;
    }

    if (!validateBarcode(generatedBarcode)) {
      toast.error("Mã vạch không hợp lệ. Vui lòng kiểm tra lại");
      return;
    }

    setIsCreating(true);
    try {
      if (onCreateAndPrint) {
        onCreateAndPrint();
      }

      onClose();
      toast.success("Đã tạo sản phẩm và chuyển sang trang in tem");
    } catch (error) {
      toast.error("Lỗi khi tạo sản phẩm");
    } finally {
      setIsCreating(false);
    }
  };

  const handleCustomBarcodeChange = (value: string) => {
    setCustomBarcode(value);
    if (barcodeType === "custom") {
      setGeneratedBarcode(value);
    }
  };

  const formattedBarcode = formatBarcodeForDisplay(
    generatedBarcode,
    displayFormat
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo mã vạch cho sản phẩm"
      description="Tạo mã vạch tự động hoặc nhập mã vạch tùy chỉnh"
    >
      <div className="space-y-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-medium mb-2">Thông tin sản phẩm</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Tên sản phẩm:</span> {productName}
            </div>
            <div>
              <span className="font-medium">Mã sản phẩm:</span> {productCode}
            </div>
            {sku && (
              <div>
                <span className="font-medium">SKU:</span> {sku}
              </div>
            )}
            <div>
              <span className="font-medium">Mã vạch từ form:</span>{" "}
              {existingBarcode || "Chưa nhập"}
            </div>
          </div>
        </div>

        <div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <Label className="text-sm font-medium flex items-center gap-1">
                Loại mã vạch
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className="max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
                  >
                    <div className="space-y-2">
                      <p className="text-xs ml-2 p-2">
                        • Mã vạch không được chứa ký tự đặc biệt (@^,~/~)
                        <br />
                        • Không sử dụng ký tự tiếng Việt có dấu
                        <br />
                        • Độ dài tối thiểu 3 ký tự, tối đa 50 ký tự
                        <br />
                        • EAN-13 phải có đúng 13 chữ số
                        <br />• Loại &quot;Tự động&quot; sẽ sử dụng mã vạch từ
                        form
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Select
                value={barcodeType}
                onValueChange={(value: BarcodeType) => setBarcodeType(value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Sử dụng mã vạch từ form</SelectItem>
                  <SelectItem value="ean13">EAN-13 (13 chữ số)</SelectItem>
                  <SelectItem value="code128">
                    CODE128 (hỗ trợ chữ và số)
                  </SelectItem>
                  <SelectItem value="custom">Tùy chỉnh</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium flex items-center gap-1">
                Định dạng hiển thị
              </Label>
              <Select
                value={displayFormat}
                onValueChange={(value: "none" | "spaced" | "dashed") =>
                  setDisplayFormat(value)
                }
              >
                <SelectTrigger className="mt-1 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Không format</SelectItem>
                  <SelectItem value="spaced">Có khoảng trắng</SelectItem>
                  <SelectItem value="dashed">Có dấu gạch ngang</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium">Xem trước mã vạch</Label>
            <div className="mt-1 p-3 border rounded-lg bg-white min-h-[80px] flex items-center justify-center">
              {generatedBarcode ? (
                <div className="text-center">
                  <BarcodeGenerator
                    value={generatedBarcode}
                    width={1.5}
                    height={40}
                    fontSize={10}
                    margin={5}
                  />
                  <div className="text-xs font-mono mt-1">
                    {formattedBarcode}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Độ dài: {generatedBarcode.length} ký tự
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 text-sm">
                  Chưa có mã vạch
                </div>
              )}
            </div>
          </div>
        </div>

        {barcodeType === "auto" && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Thông báo:</h4>
            <p className="text-sm text-blue-800">
              Sẽ sử dụng mã vạch mà bạn đã nhập vào ô &quot;Mã vạch/
              Barcode&quot; trong form.
            </p>
          </div>
        )}

        {barcodeType === "code128" && (
          <div>
            <Label htmlFor="prefix" className="text-sm font-medium">
              Tiền tố
            </Label>
            <Input
              id="prefix"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="Nhập tiền tố (tùy chọn)"
              className="mt-1"
              maxLength={5}
            />
          </div>
        )}

        {barcodeType === "custom" && (
          <div>
            <Label htmlFor="customBarcode" className="text-sm font-medium">
              Mã vạch tùy chỉnh
            </Label>
            <Input
              id="customBarcode"
              value={customBarcode}
              onChange={(e) => handleCustomBarcodeChange(e.target.value)}
              placeholder="Nhập mã vạch tùy chỉnh"
              className="mt-1"
              maxLength={50}
            />
            <p className="text-xs text-gray-500 mt-1">
              Chỉ cho phép ký tự A-Z, a-z, 0-9, dấu chấm, gạch dưới, gạch ngang
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button variant="outline" onClick={handleRegenerate}>
            Tạo lại
          </Button>
          <Button
            onClick={handleSave}
            disabled={!generatedBarcode || !validateBarcode(generatedBarcode)}
          >
            Lưu mã vạch
          </Button>
          {isNewProduct && onCreateAndPrint && (
            <Button
              onClick={handleCreateAndPrint}
              disabled={
                !generatedBarcode ||
                !validateBarcode(generatedBarcode) ||
                isCreating
              }
              className="bg-green-600 hover:bg-green-700"
            >
              {isCreating ? "Đang tạo..." : "Tạo mới và in mã vạch"}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
