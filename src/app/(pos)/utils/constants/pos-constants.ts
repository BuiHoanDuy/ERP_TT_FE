/**
 * POS System Constants
 * Centralized constants for the POS system
 */

export const POS_CONFIG = {
  // Default IDs
  DEFAULT_SHOP_ID: "1000000001",
  DEFAULT_EMPLOYEE_ID: "1000000004",

  // Points system
  POINTS_TO_VND_RATE: 10, // 1 point = 10 VND
  POINTS_EARN_RATE: 10000, // Earn 1 point per 10,000 VND

  // Search and pagination
  PRODUCT_SEARCH_DEBOUNCE_MS: 500,
  PRODUCT_SEARCH_MIN_CHARS: 2,
  PRODUCT_PAGE_SIZE_DEFAULT: 10,
  PRODUCT_PAGE_SIZE_SEARCH: 50,
  CUSTOMER_RANK_PAGE_SIZE: 100,

  // Validation limits
  NOTE_MAX_LENGTH: 500,
  PHONE_MIN_LENGTH: 10,
  PHONE_MAX_LENGTH: 11,

  // UI constants
  MAX_ORDER_TABS: 10,
  CART_ITEM_MAX_QUANTITY: 999,

  // Payment methods
  PAYMENT_METHODS: {
    CASH: "cash",
    CARD: "card",
    TRANSFER: "transfer",
    VOUCHER: "voucher",
  } as const,

  // Order status
  ORDER_STATUS: {
    PENDING: "pending",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
  } as const,
} as const;

export const POS_MESSAGES = {
  SUCCESS: {
    CUSTOMER_CREATED: "Tạo khách hàng thành công",
    PAYMENT_SUCCESS: "Thanh toán thành công!",
    POINTS_REDEEMED: "Đổi điểm thành công",
    ORDER_COMPLETED: "Đơn hàng hoàn thành",
  },
  ERROR: {
    CUSTOMER_CREATE_FAILED: "Tạo khách hàng thất bại",
    PAYMENT_FAILED: "Thanh toán thất bại",
    INSUFFICIENT_AMOUNT: "Số tiền khách đưa không đủ",
    INVALID_INPUT: "Dữ liệu không hợp lệ",
    NETWORK_ERROR: "Lỗi kết nối mạng",
  },
  INFO: {
    LOADING: "Đang tải...",
    SEARCHING: "Đang tìm kiếm...",
    PROCESSING: "Đang xử lý...",
    NO_RESULTS: "Không tìm thấy kết quả",
  },
} as const;

export const PAYMENT_LABELS: Record<string, string> = {
  Cash: "Tiền mặt",
  Card: "Quẹt thẻ",
  Transfer: "Chuyển khoản",
  TransferMore: "Chuyển khoản TK Công ty",
  GrabMart: "Grab Mart / Shopee Mart",
};

export const PAYMENT_METHOD_VALUE_MAP: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  bank: "Transfer",
  transfer: "TransferMore",
  grab: "GrabMart",
};

// Ordered list of payment methods for UI (first item is default)
export const PAYMENT_METHODS_ORDER: ReadonlyArray<string> = [
  "Cash",
  "Transfer",
  "Card",
  "TransferMore",
  "GrabMart",
];
