import { useState, useCallback } from "react";
import {
  generateBarcodeFromProductCode,
  generateEAN13Barcode,
  generateCODE128Barcode,
  validateBarcode,
  createBarcodeFromProduct,
} from "@/utils/barcode-utils";
import { toast } from "sonner";

interface UseBarcodeGeneratorOptions {
  productCode: string;
  sku?: string;
  existingBarcode?: string;
}

export const useBarcodeGenerator = (options: UseBarcodeGeneratorOptions) => {
  const { productCode, sku, existingBarcode } = options;

  const [currentBarcode, setCurrentBarcode] = useState(existingBarcode || "");
  const [isGenerating, setIsGenerating] = useState(false);

  const generateAutoBarcode = useCallback(
    (prefix: string = "SP") => {
      setIsGenerating(true);
      try {
        const barcode = generateBarcodeFromProductCode(productCode, prefix);
        setCurrentBarcode(barcode);
        return barcode;
      } catch (error) {
        toast.error("Lỗi khi tạo mã vạch tự động");
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    [productCode]
  );

  const generateEAN13 = useCallback(() => {
    setIsGenerating(true);
    try {
      const barcode = generateEAN13Barcode(sku || productCode);
      setCurrentBarcode(barcode);
      return barcode;
    } catch (error) {
      toast.error("Lỗi khi tạo mã vạch EAN-13");
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [sku, productCode]);

  const generateCODE128 = useCallback(
    (prefix: string = "") => {
      setIsGenerating(true);
      try {
        const barcode = generateCODE128Barcode(sku || productCode, prefix);
        setCurrentBarcode(barcode);
        return barcode;
      } catch (error) {
        toast.error("Lỗi khi tạo mã vạch CODE128");
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    [sku, productCode]
  );

  const setCustomBarcode = useCallback((barcode: string) => {
    if (validateBarcode(barcode)) {
      setCurrentBarcode(barcode);
      return true;
    } else {
      toast.error("Mã vạch không hợp lệ");
      return false;
    }
  }, []);

  const validateCurrentBarcode = useCallback(() => {
    return validateBarcode(currentBarcode);
  }, [currentBarcode]);

  const generateFromProduct = useCallback(
    (type: "auto" | "ean13" | "code128" = "auto") => {
      setIsGenerating(true);
      try {
        const barcode = createBarcodeFromProduct(
          {
            productCode,
            sku,
            barcode: existingBarcode,
          },
          type
        );
        setCurrentBarcode(barcode);
        return barcode;
      } catch (error) {
        toast.error("Lỗi khi tạo mã vạch từ sản phẩm");
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    [productCode, sku, existingBarcode]
  );

  const clearBarcode = useCallback(() => {
    setCurrentBarcode("");
  }, []);

  return {
    currentBarcode,
    isGenerating,
    generateAutoBarcode,
    generateEAN13,
    generateCODE128,
    setCustomBarcode,
    validateCurrentBarcode,
    generateFromProduct,
    clearBarcode,
    isValid: validateCurrentBarcode(),
  };
};
