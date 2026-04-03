/**
 * Utility functions for barcode generation and validation
 */

/**
 * Tạo mã vạch tự động từ mã sản phẩm
 * @param productCode Mã sản phẩm
 * @param prefix Tiền tố cho mã vạch (mặc định: 'SP')
 * @returns Mã vạch được tạo
 */
export function generateBarcodeFromProductCode(
  productCode: string,
  prefix: string = "SP"
): string {
  // Loại bỏ ký tự đặc biệt và khoảng trắng
  const cleanCode = productCode.replace(/[^A-Za-z0-9]/g, "");

  // Thêm tiền tố nếu chưa có
  const codeWithPrefix = cleanCode.startsWith(prefix)
    ? cleanCode
    : `${prefix}${cleanCode}`;

  // Thêm số ngẫu nhiên để đảm bảo tính duy nhất
  const randomSuffix = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");

  return `${codeWithPrefix}${randomSuffix}`;
}

/**
 * Tạo mã vạch EAN-13 từ mã sản phẩm
 * @param productCode Mã sản phẩm
 * @returns Mã vạch EAN-13 hợp lệ
 */
export function generateEAN13Barcode(productCode: string): string {
  // EAN-13 cần 12 chữ số + 1 chữ số kiểm tra
  const cleanCode = productCode.replace(/[^0-9]/g, "");

  // Lấy 12 chữ số đầu tiên
  let code12 = cleanCode.slice(0, 12);

  // Nếu không đủ 12 chữ số, thêm số 0 vào đầu
  while (code12.length < 12) {
    code12 = "0" + code12;
  }

  // Tính chữ số kiểm tra
  const checkDigit = calculateEAN13CheckDigit(code12);

  return code12 + checkDigit;
}

/**
 * Tính chữ số kiểm tra cho EAN-13
 * @param code12 12 chữ số đầu tiên
 * @returns Chữ số kiểm tra
 */
function calculateEAN13CheckDigit(code12: string): string {
  let sum = 0;

  for (let i = 0; i < 12; i++) {
    const digit = parseInt(code12[i]);
    sum += digit * (i % 2 === 0 ? 1 : 3);
  }

  const remainder = sum % 10;
  const checkDigit = remainder === 0 ? 0 : 10 - remainder;

  return checkDigit.toString();
}

/**
 * Tạo mã vạch CODE128 từ mã sản phẩm
 * @param productCode Mã sản phẩm
 * @param prefix Tiền tố
 * @returns Mã vạch CODE128
 */
export function generateCODE128Barcode(
  productCode: string,
  prefix: string = ""
): string {
  // CODE128 hỗ trợ tất cả ký tự ASCII
  const cleanCode = productCode.replace(/[^A-Za-z0-9._-]/g, "");
  return prefix + cleanCode;
}

/**
 * Validate mã vạch
 * @param barcode Mã vạch cần kiểm tra
 * @returns true nếu hợp lệ, false nếu không hợp lệ
 */
export function validateBarcode(barcode: string): boolean {
  if (!barcode || barcode.trim().length === 0) {
    return false;
  }

  // Kiểm tra độ dài (tối thiểu 3 ký tự, tối đa 50 ký tự)
  if (barcode.length < 3 || barcode.length > 50) {
    return false;
  }

  // Kiểm tra ký tự đặc biệt không được phép
  const invalidChars = /[@^~\/\\]/;
  if (invalidChars.test(barcode)) {
    return false;
  }

  // Kiểm tra ký tự tiếng Việt có dấu
  const vietnameseChars =
    /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  if (vietnameseChars.test(barcode)) {
    return false;
  }

  return true;
}

/**
 * Tạo mã vạch ngẫu nhiên cho mục đích test
 * @param length Độ dài mã vạch (mặc định: 13)
 * @returns Mã vạch ngẫu nhiên
 */
export function generateRandomBarcode(length: number = 13): string {
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let result = "";

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}

/**
 * Format mã vạch để hiển thị
 * @param barcode Mã vạch gốc
 * @param format Định dạng hiển thị ('spaced', 'dashed', 'none')
 * @returns Mã vạch đã format
 */
export function formatBarcodeForDisplay(
  barcode: string,
  format: "spaced" | "dashed" | "none" = "none"
): string {
  if (!barcode) return "";

  switch (format) {
    case "spaced":
      // Thêm khoảng trắng sau mỗi 4 ký tự
      return barcode.replace(/(.{4})/g, "$1 ").trim();
    case "dashed":
      // Thêm dấu gạch ngang sau mỗi 4 ký tự
      return barcode.replace(/(.{4})/g, "$1-").slice(0, -1);
    default:
      return barcode;
  }
}

/**
 * Tạo mã vạch từ thông tin sản phẩm
 * @param product Thông tin sản phẩm
 * @param type Loại mã vạch ('auto', 'ean13', 'code128')
 * @returns Mã vạch được tạo
 */
export function createBarcodeFromProduct(
  product: {
    productCode: string;
    sku?: string;
    barcode?: string;
  },
  type: "auto" | "ean13" | "code128" = "auto"
): string {
  // Nếu đã có mã vạch, trả về
  if (product.barcode && validateBarcode(product.barcode)) {
    return product.barcode;
  }

  // Sử dụng SKU nếu có
  const sourceCode = product.sku || product.productCode;

  switch (type) {
    case "ean13":
      return generateEAN13Barcode(sourceCode);
    case "code128":
      return generateCODE128Barcode(sourceCode);
    default:
      return generateBarcodeFromProductCode(sourceCode);
  }
}
