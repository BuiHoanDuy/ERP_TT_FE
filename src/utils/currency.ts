/**
 * Converts a number to Vietnamese dong format
 * @param amount - The amount to convert
 * @param options - Formatting options
 * @returns Formatted Vietnamese dong string
 */
export const formatVietnameseDong = (
  amount: number | null | undefined,
  options: {
    showSymbol?: boolean;
    showDecimals?: boolean;
    locale?: string;
  } = {}
): string => {
  const { showSymbol = true, showDecimals = false, locale = "vi-VN" } = options;

  if (amount == null || isNaN(amount)) {
    return "-";
  }

  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: showDecimals ? 0 : 0,
    maximumFractionDigits: showDecimals ? 0 : 0,
  });

  let formatted = formatter.format(amount);

  // Remove the currency symbol if not needed
  if (!showSymbol) {
    formatted = formatted.replace(/₫|VND/g, "").trim();
  }

  return formatted;
};

/**
 * Converts a number to Vietnamese dong with custom formatting
 * @param amount - The amount to convert
 * @returns Formatted string like "147.000 đ"
 */
export const formatDong = (amount: number | null | undefined): string => {
  if (amount == null || isNaN(amount)) {
    return "-";
  }

  return `${amount.toLocaleString("vi-VN")} đ`;
};

/**
 * Converts a number to Vietnamese dong with thousands separator
 * @param amount - The amount to convert
 * @returns Formatted string like "147,000 VND"
 */
export const formatDongWithVND = (
  amount: number | null | undefined
): string => {
  if (amount == null || isNaN(amount)) {
    return "-";
  }

  return `${amount.toLocaleString("vi-VN")} VND`;
};
