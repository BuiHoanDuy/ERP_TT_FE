import { z } from "zod";
import {
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGE_SIZE_MB,
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_IMPORT_FILE_TYPES,
  MAX_IMPORT_FILE_SIZE,
} from "./constants";
import { VALID_COLUMNS } from "@/constants/user-export-options";
import { isValidPhoneNumber } from "react-phone-number-input";

// Email configuration validation constants
export const EMAIL_VALIDATION = {
  HOST: {
    minLength: 5,
    maxLength: 100,
    pattern: /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$|^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/,
  },
  PORT: { min: 1, max: 65535 },
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD: { minLength: 1 },
} as const;

// Notification type validation constants
export const NOTIFICATION_VALIDATION_LIMITS = {
  MAX_RETRY: { min: 1, max: 10 },
  RETENTION_DAYS: { min: 1, max: 365 },
} as const;

export const userProfileSchema = z.object({
  displayName: z
    .string()
    .min(1, "Tên hiển thị không được để trống")
    .max(200, "Tên hiển thị không được vượt quá 200 ký tự"),
  phone: z.string().refine((val) => isValidPhoneNumber(val), {
    message: "Số điện thoại không hợp lệ hoặc thiếu mã quốc gia",
  }),
  email: z.string().email("Email không hợp lệ").optional(),
});

export const promotionSchema = z.object({
  Name: z
    .string()
    .min(1, "Tên khuyến mãi là bắt buộc")
    .max(250, "Tên khuyến mãi không được vượt quá 250 ký tự"),
  Description: z
    .string()
    .max(500, "Mô tả không được vượt quá 500 ký tự")
    .optional(),
  Conditions: z
    .string()
    .min(1, "Điều kiện là bắt buộc")
    .max(500, "Điều kiện không được vượt quá 500 ký tự"),
  SaleChannel: z.string().min(1, "Kênh bán là bắt buộc"),
  PromotionType: z.string().min(1, "Loại khuyến mãi là bắt buộc"),
  BenefitType: z.string().min(1, "Loại lợi ích là bắt buộc"),
  DateRange: z.object({
    from: z.preprocess(
      (val) => (val ? new Date(val as string) : undefined),
      z.date({ required_error: "Ngày bắt đầu là bắt buộc" })
    ),
    to: z
      .preprocess(
        (val) => (val ? new Date(val as string) : null),
        z.date().nullable()
      )
      .optional(),
  }),
  MaxUsage: z.number(),
  MaxUsagePerCustomer: z.number(),
  Note: z.string().max(500, "Ghi chú không được vượt quá 500 ký tự").optional(),
  BenefitValue: z.number().min(1, "Giá trị phải lớn hơn 0"),
});

export const promotionDetailSchema = z.object({
  ProductId: z.string().min(1, "Vui lòng chọn sản phẩm"),
  Quantity: z
    .number({ required_error: "Số lượng là bắt buộc" })
    .min(1, "Số lượng phải lớn hơn 0"),
  Price: z
    .number({ required_error: "Giá là bắt buộc" })
    .min(0, "Giá không được âm"),
  Note: z.string().max(500, "Tối đa 500 ký tự").optional(),
  IsGift: z.boolean().optional(),
});

export const codeFormSchema = z.object({
  code: z
    .string()
    .max(100, "Mã danh mục không được vượt quá 100 ký tự")
    .regex(
      /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/,
      "Mã không đúng quy tắc"
    ),
  displayAs: z
    .string()
    .min(1, "Tên hiển thị là bắt buộc")
    .max(255, "Tên hiển thị không được vượt quá 255 ký tự"),
  sequence: z.number().min(1, "Thứ tự phải lớn hơn 0"),
  pid: z.string().optional(),
  valueType: z.string().optional(),
  value: z
    .union([z.string(), z.boolean()])
    .transform((val) => String(val))
    .optional(),
  description: z
    .string()
    .min(1, "Mô tả là bắt buộc")
    .max(255, "Mô tả không được vượt quá 255 ký tự"),
  status: z.string().min(1, "Trạng thái là bắt buộc"),
  canDelete: z.boolean(),
  canEdit: z.boolean(),
});

export const supplierGroupSchema = z.object({
  code: z
    .string()
    .min(1, "Mã nhóm nhà cung cấp là bắt buộc")
    .max(20, "Mã nhóm nhà cung cấp không được vượt quá 20 ký tự")
    .regex(
      /^[A-Za-z0-9](?:[A-Za-z0-9_]*[A-Za-z0-9])?$/,
      "Mã không đúng quy tắc"
    ),
  displayAs: z
    .string()
    .min(1, "Tên nhóm nhà cung cấp là bắt buộc")
    .max(100, "Tên nhóm nhà cung cấp không được vượt quá 100 ký tự"),
  description: z
    .string()
    .max(255, "Mô tả không được vượt quá 255 ký tự")
    .optional(),
});

export const supplierAllSchema = z.object({
  Name: z
    .string()
    .min(1, "Tên nhà cung cấp không được để trống")
    .max(200, "Tên nhà cung cấp không được quá 200 ký tự")
    .regex(
      /^[\p{L}\p{N}\p{P}\p{Zs}]+$/u,
      "Tên chỉ được chứa chữ cái, số, khoảng trắng và dấu câu thông thường"
    ),
  SupplierCode: z
    .string()
    .min(1, "Mã nhà cung cấp không được để trống")
    .max(50, "Mã nhà cung cấp không được vượt quá 50 ký tự")
    .regex(
      /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/,
      "Mã không đúng quy tắc"
    ),
  TaxCode: z
    .string()
    .min(1, "Mã số thuế không được để trống")
    .regex(/^(?:\d{13}|\d{10}-\d{3})$/, "Mã số thuế phải có đúng 13 chữ số ")
    .transform((val) => val.toUpperCase()),
  Address: z
    .string()
    .min(1, "Địa chỉ không được để trống")
    .max(200, "Địa chỉ không được vượt quá 200 ký tự")
    .regex(/^[\p{L}\p{N}\s,.\-\/]+$/u, "Địa chỉ chứa ký tự không hợp lệ"),
  ContactPerson: z
    .string()
    .min(1, "Người liên hệ không được để trống")
    .max(200, "Người liên hệ không được vượt quá 200 ký tự")
    .regex(/^[\p{L}\p{M}\s\.,'"-]+$/u, "Người liên hệ chứa ký tự không hợp lệ"),
  PhoneNumber: z
    .string()
    .min(1, "Số điện thoại không được để trống")
    .refine((val) => isValidPhoneNumber(val), {
      message: "Số điện thoại không hợp lệ hoặc thiếu mã quốc gia",
    }),
  Email: z
    .string()
    .email("Email không hợp lệ")
    .min(1, "Email không được để trống")
    .max(50, "Email không được vượt quá 50 ký tự")
    .optional()
    .or(z.literal("")),
  SupplierGroup: z.string({
    required_error: "Nhóm nhà cung cấp là bắt buộc",
  }),
  SupplierType: z.string().optional(),
  DebtLimit: z
    .preprocess((val) => {
      if (val === "" || val === undefined || val === null) return 0;

      const num = Number(val);
      return isNaN(num) ? undefined : num;
    }, z.number().max(999999999999, "Tối đa 12 chữ số").default(0))
    .refine((val) => val === 0 || val > 0),
  Note: z
    .string()
    .max(500, "Ghi chú & Mô tả không được vượt quá 500 ký tự")
    .optional()
    .default(""),
});

export const customerRankSchema = z.object({
  code: z
    .string()
    .min(1, "Mã hạng khách hàng là bắt buộc")
    .max(20, "Mã hạng khách hàng không được vượt quá 20 ký tự")
    .regex(
      /^[A-Za-z](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/,
      "Mã không đúng quy tắc"
    ),
  displayAs: z
    .string()
    .min(1, "Tên hạng khách hàng là bắt buộc")
    .max(100, "Tên hạng khách hàng không được vượt quá 100 ký tự"),
  valueType: z.string().default("INT"),
  sequence: z.string().optional(),
  value: z
    .string()
    .regex(/^[-]?\d+$/, "Giá trị phải là số nguyên")
    .default("0"),
  description: z
    .string()
    .max(255, "Mô tả không được vượt quá 255 ký tự")
    .optional(),
});

export const positionFormSchema = z.object({
  id: z.string().optional().nullable(),
  code: z
    .string()
    .min(1, "Mã chức danh là bắt buộc")
    .max(20, "Mã chức danh tối đa 20 ký tự")
    .regex(
      /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/,
      "Mã không đúng quy tắc"
    ),
  title: z
    .string()
    .min(1, "Tên chức danh là bắt buộc")
    .max(200, "Tên chức danh tối đa 200 ký tự"),
  jobPurpose: z
    .string()
    .min(1, "Mục tiêu công việc là bắt buộc")
    .max(3000, "Mục tiêu công việc tối đa 3000 ký tự"),
  skills: z
    .string()
    .min(1, "Kỹ năng là bắt buộc")
    .max(3000, "Kỹ năng tối đa 3000 ký tự"),
  jobDescription: z
    .string()
    .min(1, "Mô tả công việc là bắt buộc")
    .max(3000, "Mô tả công việc tối đa 3000 ký tự"),
  responsibilities: z
    .string()
    .min(1, "Trách nhiệm là bắt buộc")
    .max(3000, " Trách nhiệm tối đa 3000 ký tự"),
  requirements: z
    .string()
    .min(1, "Yêu cầu là bắt buộc")
    .max(3000, "Yêu cầu tối đa 3000 ký tự"),
  qualifications: z.string().min(1, "Trình độ là bắt buộc"),
  kpi: z.string().min(1, "KPI là bắt buộc").max(3000, "KPI tối đa 3000 ký tự"),
  workingConditions: z
    .string()
    .min(1, "Điều kiện làm việc là bắt buộc")
    .max(3000, "Điều kiện tối đa 3000 ký tự"),
  workingType: z.string().min(1, "Hình thức làm việc là bắt buộc"),
  salaryRange: z.string().min(1, "Khoảng lương là bắt buộc"),
  workLevel: z.string().min(1, "Cấp bậc công việc là bắt buộc"),
  salaryStructureId: z.string().min(1, "Tên bảng lương là bắt buộc"),
  authority: z
    .string()
    .min(1, "Quyền hạn là bắt buộc")
    .max(3000, "Quyền hạn tối đa 3000 ký tự"),
  benefits: z
    .string()
    .min(1, "Phúc lợi là bắt buộc")
    .max(3000, "Phúc lợi tối đa 3000 ký tự"),
  managementLevel: z.string().optional().nullable(),
  notes: z.string().max(3000, "Ghi tối đa 3000 ký tự").nullable().optional(),
  status: z.string().optional().nullable(),
});

export const voucherSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, "Mã voucher là bắt buộc")
      .max(50, "Mã voucher không được vượt quá 50 ký tự")
      .regex(/^[A-Za-z0-9]+$/, "Mã voucher chỉ được chứa chữ cái, số"),

    description: z
      .string()
      .trim()
      .min(1, "Mô tả không được để trống")
      .max(500, "Mô tả không được vượt quá 500 ký tự"),

    forCustomerId: z
      .array(z.number().int().positive("ID khách hàng phải là số nguyên dương"))
      .optional(),

    discountType: z.string().min(1, "Hình thức giảm giá là bắt buộc"),

    discountValue: z
      .number()
      .positive("Giá trị voucher phải lớn hơn 0")
      .max(9999999999, "Giá trị voucher tối đa 10 chữ số"),

    minOrderValue: z
      .number()
      .positive("Giá trị đơn hàng tối thiểu phải lớn hơn 0")
      .max(9999999999, "Giá trị đơn hàng tối đa 10 chữ số"),

    validFrom: z.date({ required_error: "Thời gian bắt đầu là bắt buộc" }),
    validTo: z.date({ required_error: "Thời gian kết thúc là bắt buộc" }),

    maxUsage: z
      .number()
      .int("Số lượng voucher phải là số nguyên")
      .positive("Số lượng voucher phải lớn hơn 0")
      .max(99999, "Số lượng voucher tối đa 5 chữ số"),
  })
  .refine((data) => data.validTo >= data.validFrom, {
    message: "Thời gian kết thúc phải sau thời gian bắt đầu",
    path: ["validTo"],
  })
  .refine(
    (data) => data.discountType !== "Phần trăm" || data.discountValue <= 50,
    {
      message: "Giá trị phần trăm không được vượt quá 50%",
      path: ["discountValue"],
    }
  );

/**
 * Type cho dữ liệu form hồ sơ người dùng
 */
export type FormData = z.infer<typeof userProfileSchema>;

/**
 * Kiểm tra file ảnh hợp lệ
 * @param file File ảnh cần kiểm tra
 * @returns Thông báo lỗi nếu file không hợp lệ, hoặc null nếu hợp lệ
 */
export function validateImageFile(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const allowedExtensions = ACCEPTED_IMAGE_TYPES.map((type) =>
    type.replace("image/", "")
  );
  const allowedMimeTypes = ACCEPTED_IMAGE_TYPES;

  if (
    !ext ||
    !allowedExtensions.includes(ext) ||
    !allowedMimeTypes.includes(file.type)
  ) {
    return `Định dạng ảnh không được hỗ trợ. Chỉ hỗ trợ ${allowedExtensions.join(", ")}.`;
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `Ảnh quá lớn. Vui lòng chọn ảnh < ${MAX_IMAGE_SIZE_MB}MB.`;
  }

  return null;
}

/**
 * Kiểm tra file import (.csv, .xlsx, ...) hợp lệ
 * @param file File import cần kiểm tra
 * @returns Thông báo lỗi nếu file không hợp lệ, hoặc null nếu hợp lệ
 */
export function validateImportFile(file: File): string | null {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  const baseName = file.name.slice(0, file.name.lastIndexOf("."));
  if (!/^[a-zA-Z0-9_\- ()]+$/.test(baseName)) {
    return "Tên file không được chứa ký tự đặc biệt (chỉ cho phép chữ, số, _, -, dấu cách, ()).";
  }

  if (!ACCEPTED_IMPORT_FILE_TYPES.includes(ext)) {
    return `File phải có định dạng ${ACCEPTED_IMPORT_FILE_TYPES.join(", ")}.`;
  }

  if (file.size > MAX_IMPORT_FILE_SIZE) {
    return `Kích thước file vượt quá ${MAX_IMPORT_FILE_SIZE / (1024 * 1024)}MB.`;
  }

  return null;
}

export const roleAssignmentSchema = z.object({
  roleId: z.string().min(1, "Vai trò không được để trống"),
  expiresAt: z.string().nullable().optional(),
});

export type RoleAssignmentInput = z.infer<typeof roleAssignmentSchema>;
/**
 * Kiểm tra dữ liệu xuất người dùng hợp lệ
 * @param data Dữ liệu xuất người dùng cần kiểm tra
 * @returns Thông báo lỗi nếu dữ liệu không hợp lệ, hoặc null nếu hợp lệ
 */
export const exportUserSchema = z.object({
  format: z.enum(["xlsx", "csv", "xlsm"]),
  filters: z.object({
    status: z.string().optional(),
    search: z.string().optional(),
    searchBy: z.string().optional(),
    sortBy: z.string().optional(),
    sortDirection: z.enum(["", "asc", "desc"]).optional(),
    pageNum: z.preprocess(
      (val) => (val === "" ? undefined : val),
      z
        .number({
          required_error: "Vui lòng nhập số trang",
          invalid_type_error: "Số trang phải là số",
        })
        .min(1, "Số trang tối thiểu là 1")
    ),
    pageSize: z.preprocess(
      (val) => (val === "" ? undefined : val),
      z
        .number({
          required_error: "Vui lòng nhập số dòng tối đa",
          invalid_type_error: "Số dòng tối đa phải là số",
        })
        .min(1, "Số dòng tối thiểu là 1")
        .max(10000, "Số dòng tối đa là 10000")
    ),
  }),
  columns: z.array(z.enum(VALID_COLUMNS)).min(1, "Chọn ít nhất 1 cột"),
});

export const TYPE_LABELS = {
  BUS_NOTI: "Nghiệp vụ",
  SYS_NOTI: "Hệ thống",
  INT_NOTI: "Nội bộ",
} as const;

// Common email validation schema that can be reused
export const emailSchema = z
  .string()
  .min(1, "Email không được để trống")
  .email("Email không đúng định dạng")
  .regex(
    EMAIL_VALIDATION.EMAIL,
    "Email phải có định dạng hợp lệ (ví dụ: user@domain.com)"
  )
  .max(255, "Email không được vượt quá 255 ký tự");

// Common password validation schema
export const simplePasswordSchema = z
  .string()
  .min(1, "Mật khẩu không được để trống")
  .min(EMAIL_VALIDATION.PASSWORD.minLength, "Mật khẩu phải có ít nhất 1 ký tự");

// Common host validation schema
export const hostSchema = z
  .string()
  .min(1, "Host không được để trống")
  .min(EMAIL_VALIDATION.HOST.minLength, "Host phải có ít nhất 5 ký tự")
  .max(EMAIL_VALIDATION.HOST.maxLength, "Host không được vượt quá 100 ký tự")
  .regex(
    EMAIL_VALIDATION.HOST.pattern,
    "Host phải là địa chỉ server hợp lệ (ví dụ: smtp.gmail.com hoặc 192.168.1.1)"
  );

// Common port validation schema
export const portSchema = z.preprocess(
  (val) => {
    if (val === "" || val === undefined || val === null) return undefined;
    const num = Number(val);
    return isNaN(num) ? undefined : num;
  },
  z
    .number({
      required_error: "Port không được để trống",
      invalid_type_error: "Port phải là số",
    })
    .min(EMAIL_VALIDATION.PORT.min, "Port phải là số nguyên dương (1-65535)")
    .max(EMAIL_VALIDATION.PORT.max, "Port phải trong phạm vi 1-65535")
    .int("Port phải là số nguyên")
);

// Email configuration schema using common schemas
export const emailConfigFormSchema = z.object({
  host: hostSchema,
  port: portSchema,
  email: emailSchema,
  password: simplePasswordSchema,
});

export type EmailConfigFormData = z.infer<typeof emailConfigFormSchema>;

// Notification type schema
export const notificationTypeFormSchema = z
  .object({
    maxRetry: z.preprocess(
      (val) => (val === "" || val === undefined ? 0 : Number(val)),
      z
        .number()
        .min(0, "Số lần gửi lại tối đa không được âm")
        .max(
          NOTIFICATION_VALIDATION_LIMITS.MAX_RETRY.max,
          `Số lần gửi lại tối đa không được vượt quá ${NOTIFICATION_VALIDATION_LIMITS.MAX_RETRY.max}`
        )
    ),
    maxRetentionDays: z.preprocess(
      (val) => (val === "" || val === undefined ? 0 : Number(val)),
      z
        .number()
        .min(0, "Số ngày lưu tối đa không được âm")
        .max(
          NOTIFICATION_VALIDATION_LIMITS.RETENTION_DAYS.max,
          `Số ngày lưu tối đa không được vượt quá ${NOTIFICATION_VALIDATION_LIMITS.RETENTION_DAYS.max} ngày`
        )
    ),
    isEnabled: z.boolean().default(false),
  })
  .refine(
    (data) => {
      // Only validate positive values when notification is enabled
      if (data.isEnabled) {
        return data.maxRetry > 0 && data.maxRetentionDays > 0;
      }
      return true;
    },
    {
      message: "Khi bật thông báo, số lần gửi và số ngày lưu phải lớn hơn 0",
      path: ["maxRetry"], // This will show error on maxRetry field
    }
  );

export type NotificationTypeFormData = z.infer<
  typeof notificationTypeFormSchema
>;

// Strong password schema for password change functionality
export const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { message: "Vui lòng nhập mật khẩu hiện tại" }),
    newPassword: z
      .string()
      .min(8, { message: "Mật khẩu mới phải có ít nhất 8 ký tự" })
      .max(128, { message: "Mật khẩu mới không được vượt quá 128 ký tự" })
      .regex(/[A-Z]/, {
        message: "Mật khẩu mới phải có ít nhất 1 chữ cái viết hoa (A-Z)",
      })
      .regex(/[a-z]/, {
        message: "Mật khẩu mới phải có ít nhất 1 chữ cái viết thường (a-z)",
      })
      .regex(/[0-9]/, {
        message: "Mật khẩu mới phải có ít nhất 1 chữ số (0-9)",
      })
      .regex(/[!@#$%^&*(),.?":{}|<>\[\]\\/\-_+=;'`~]/, {
        message: "Mật khẩu mới phải có ít nhất 1 ký tự đặc biệt",
      }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu không khớp",
    path: ["confirmPassword"],
  });

export const functionFormSchema = z.object({
  name: z
    .string()
    .min(1, "Tên không được để trống")
    .max(100, "Tên không được vượt quá 100 ký tự"),

  code: z
    .string()
    .min(1, "Mã không được để trống")
    .max(100, "Mã không được vượt quá 100 ký tự"),

  module: z.string().min(1, "Module không được để trống"),

  level: z
    .number({
      required_error: "Level không được để trống",
      invalid_type_error: "Level phải là một số",
    })
    .refine((val) => val >= 1 && val <= 3, {
      message: "Level không được lớn hơn 3 và nhỏ hơn 1",
    }),

  description: z
    .string()
    .min(1, "Mô tả không được để trống")
    .max(500, "Mô tả không được vượt quá 500 ký tự"),

  pid: z.string().optional(),
});

export type FunctionFormData = z.infer<typeof functionFormSchema>;
/**
 * Validation schema for user device query parameters
 */
export const userDeviceQuerySchema = z.object({
  // Pagination
  pageNum: z.number().min(1, "Số trang phải lớn hơn 0").default(1),
  pageSize: z
    .number()
    .min(1, "Số bản ghi mỗi trang phải lớn hơn 0")
    .default(10),

  // Search & Filtering
  search: z.string().optional(),
  status: z
    .string()
    .refine((val) => !val || ["ACT", "INA", "REV"].includes(val), {
      message: "Trạng thái phải là ACT, INA, hoặc REV",
    })
    .optional(),
  deviceType: z.string().optional(),
  appName: z.string().optional(),

  // Sorting
  sortBy: z
    .string()
    .refine(
      (val) =>
        [
          "CreatedOn",
          "DeviceType",
          "AppName",
          "Status",
          "LastAccessedOn",
        ].includes(val),
      {
        message: "Trường sắp xếp không hợp lệ",
      }
    )
    .default("CreatedOn"),
  sortDirection: z
    .string()
    .refine((val) => ["asc", "desc"].includes(val), {
      message: "Hướng sắp xếp phải là asc hoặc desc",
    })
    .default("desc"),
});

export type UserDeviceQueryParams = z.infer<typeof userDeviceQuerySchema>;

/**
 * Helper function to validate and sanitize user device query parameters
 */
export function validateUserDeviceQueryParams(params: any): {
  pageNum: number;
  pageSize: number;
  search?: string;
  status?: string;
  deviceType?: string;
  appName?: string;
  sortBy: string;
  sortDirection: "asc" | "desc";
} {
  const result = userDeviceQuerySchema.safeParse(params);
  if (result.success) {
    return {
      ...result.data,
      sortDirection: result.data.sortDirection as "asc" | "desc",
    };
  }

  // Return default values if validation fails
  return {
    pageNum: 1,
    pageSize: 10,
    sortBy: "CreatedOn",
    sortDirection: "desc",
  };
}

export const employeePositionSchema = z.object({
  employeeId: z.string().min(1, "Nhân viên không được để trống"),
  positionId: z.string().min(1, "Vị trí/Chức danh không được để trống"),
  departmentId: z.string().min(1, "Phòng ban không được để trống"),
  managerId: z.string().min(1, "Quản lý trực tiếp không được để trống"),
  buddyId: z.string().optional(),
  contractId: z.string().optional(),
  startDate: z.date({
    required_error: "Ngày bắt đầu không được để trống",
  }),
  endDate: z.date().optional(),
  isProbation: z.boolean().default(false),
  note: z.string().optional(),
});

export type EmployeePositionFormValues = z.infer<typeof employeePositionSchema>;

export const departmentSchema = z.object({
  code: z
    .string()
    .min(1, "Mã phòng ban không được để trống")
    .max(20, "Mã phòng ban không được vượt quá 20 ký tự")
    .regex(
      /^[A-Za-z0-9._-]+$/,
      "Mã phòng ban chỉ được chứa chữ cái, số, dấu chấm, gạch dưới và gạch ngang"
    )
    .refine(
      (val) => val.trim().length > 0,
      "Mã phòng ban không được chỉ chứa dấu khoảng trắng"
    ),
  name: z
    .string()
    .min(1, "Tên phòng ban không được để trống")
    .max(200, "Tên phòng ban không được vượt quá 200 ký tự")
    .refine(
      (val) => val.trim().length > 0,
      "Tên phòng ban không được chỉ chứa dấu khoảng trắng"
    ),
  parentId: z.string().optional(),
  level: z
    .number()
    .min(1, "Cấp độ phải lớn hơn 0")
    .max(10, "Cấp độ không được vượt quá 10"),
  departmentType: z.string().min(1, "Loại phòng ban không được để trống"),
  location: z
    .string()
    .max(500, "Vị trí không được vượt quá 500 ký tự")
    .optional()
    .refine(
      (val) => !val || val.trim().length > 0,
      "Vị trí không được chỉ chứa dấu khoảng trắng"
    ),
  description: z
    .string()
    .max(2000, "Mô tả không được vượt quá 2000 ký tự")
    .optional()
    .refine(
      (val) => !val || val.trim().length > 0,
      "Mô tả không được chỉ chứa dấu khoảng trắng"
    ),
  leaderId: z.string().min(1, "Trưởng phòng không được để trống"),
  status: z.string().min(1, "Trạng thái không được để trống").optional(),
});

export type DepartmentFormValues = z.infer<typeof departmentSchema>;

// Individual validation functions for department fields
export const validateDepartmentCode = (code: string): string | undefined => {
  const trimmedCode = code.trim().toUpperCase();
  if (!trimmedCode) {
    return "Mã phòng ban không được để trống";
  }
  if (trimmedCode.length > 50) {
    return "Mã phòng ban tối đa 50 ký tự";
  }
  if (!/^[A-Za-z0-9._-]+$/.test(trimmedCode)) {
    return "Mã phòng ban chỉ được chứa chữ cái, số, dấu chấm, gạch dưới và gạch ngang";
  }
  return undefined;
};

export const validateDepartmentName = (name: string): string | undefined => {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return "Tên phòng ban không được để trống";
  }
  if (trimmedName.length > 200) {
    return "Tên phòng ban tối đa 200 ký tự";
  }
  return undefined;
};

export const validateDepartmentDescription = (
  description: string
): string | undefined => {
  if (description && description.length > 2000) {
    return "Mô tả phòng ban tối đa 2000 ký tự";
  }
  return undefined;
};

export const validateDepartmentLocation = (
  location: string
): string | undefined => {
  if (location && location.length > 500) {
    return "Vị trí phòng ban tối đa 500 ký tự";
  }
  return undefined;
};

export const validateDepartmentLevel = (level: number): string | undefined => {
  if (level < 1) {
    return "Cấp độ phòng ban phải lớn hơn 0";
  }
  if (level > 10) {
    return "Cấp độ phòng ban không được vượt quá 10";
  }
  return undefined;
};

// UOM validation functions
export const validateUomCode = (code: string): string | undefined => {
  const trimmedCode = code.trim();
  if (!trimmedCode) {
    return "Mã đơn vị không được để trống";
  }
  if (trimmedCode.length > 20) {
    return "Mã đơn vị tối đa 20 ký tự";
  }
  return undefined;
};

export const validateUomValue = (value: string): string | undefined => {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return "Tên đơn vị không được để trống";
  }
  if (trimmedValue.length > 200) {
    return "Tên đơn vị tối đa 200 ký tự";
  }
  return undefined;
};

export const validateUomDescription = (
  description: string
): string | undefined => {
  if (description && description.length > 2000) {
    return "Mô tả đơn vị tối đa 2000 ký tự";
  }
  return undefined;
};

// UOM schema
export const uomSchema = z.object({
  Code: z
    .string()
    .min(1, "Mã đơn vị là bắt buộc")
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, "Mã đơn vị không được để trống"),
  Value: z
    .string()
    .min(1, "Tên đơn vị là bắt buộc")
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, "Tên đơn vị không được để trống"),
  Description: z
    .string()
    .optional()
    .transform((val) => val?.trim() || ""),
  Sequence: z.number().optional(),
  Status: z.enum(["ACT", "INA"]).default("ACT"),
});

export type UomFormValues = z.infer<typeof uomSchema>;

// Category validation schema
export const categoryFormSchema = z.object({
  Code: z
    .string({ required_error: "Mã ngành hàng không được để trống" })
    .min(1, "Mã ngành hàng không được để trống"),
  Name: z
    .string({ required_error: "Tên ngành hàng không được để trống" })
    .min(1, "Tên ngành hàng không được để trống"),
  Description: z.string().optional(),
  Note: z.string().optional(),
  Status: z.enum(["ACT", "INA"]).default("ACT"),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

// Category form modal schema (for create/edit modal)
export const categoryFormModalSchema = z.object({
  name: z
    .string({ required_error: "Tên ngành hàng không được để trống" })
    .min(1, "Tên ngành hàng không được để trống"),
  categoryCode: z
    .string({ required_error: "Mã ngành hàng không được để trống" })
    .min(1, "Mã ngành hàng không được để trống"),
  pid: z.string().optional(),
  description: z.string().optional(),
  note: z.string().optional(),
  status: z.enum(["ACT", "INA"]).default("ACT"),
});

export type CategoryFormModalValues = z.infer<typeof categoryFormModalSchema>;
export const discountFormSchema = z
  .object({
    name: z
      .string()
      .min(1, "Tên chiết khấu là bắt buộc")
      .max(200, "Tên chiết khấu không được vượt quá 200 ký tự"),
    description: z
      .string()
      .min(1, "Mô tả là bắt buộc")
      .max(500, "Mô tả không được vượt quá 500 ký tự"),
    discountValue: z
      .string()
      .min(1, "Giá trị chiết khấu là bắt buộc")
      .regex(/^\d+(\.\d+)?$/, "Giá trị phải là số, không âm"),
    validFrom: z.date({
      required_error: "Thời gian bắt đầu là bắt buộc",
    }),
    validTo: z.date().optional(),
    applyTo: z.string().min(1, "Vui lòng chọn sản phẩm áp dụng chiết khấu"),
    discountType: z.string().min(1, "Loại chiết khấu là bắt buộc"),
    minimumQuantity: z
      .string()
      .min(1, "Số lượng tối thiểu là bắt buộc")
      .regex(/^\d+$/, "Số lượng tối thiểu phải là số nguyên dương")
      .transform((val) => Number(val))
      .optional(),
    note: z
      .string()
      .max(500, "Ghi chú không được vượt quá 500 ký tự")
      .optional(),
  })
  .refine(
    (data) => {
      if (data.validFrom && data.validTo) {
        const fromDate = new Date(data.validFrom);
        const toDate = new Date(data.validTo);

        fromDate.setHours(0, 0, 0, 0);
        toDate.setHours(0, 0, 0, 0);

        if (fromDate.getTime() === toDate.getTime()) {
          return false;
        }
      }
      return true;
    },
    {
      message: "Ngày bắt đầu và ngày kết thúc không được trùng nhau",
      path: ["validTo"],
    }
  )
  .refine(
    (data) => {
      if (data.validFrom && data.validTo) {
        const fromDate = new Date(data.validFrom);
        const toDate = new Date(data.validTo);

        fromDate.setHours(0, 0, 0, 0);
        toDate.setHours(0, 0, 0, 0);

        if (fromDate.getTime() >= toDate.getTime()) {
          return false;
        }
      }
      return true;
    },
    {
      message: "Ngày bắt đầu phải nhỏ hơn ngày kết thúc",
      path: ["validTo"],
    }
  )
  .refine(
    (data) => {
      const discountValue = parseFloat(data.discountValue);
      if (data.discountType === "PERCENTAGE") {
        return discountValue >= 0 && discountValue <= 50;
      }
      if (data.discountType === "FIXED_AMOUNT") {
        return discountValue > 0;
      }
      return true;
    },
    {
      message: "Phần trăm phải từ 0-50%, tiền mặt phải lớn hơn 0",
      path: ["discountValue"],
    }
  );

export type DiscountFormValues = z.infer<typeof discountFormSchema>;

export const customerGroupSchema = z.object({
  code: z
    .string()
    .min(1, "Mã nhóm khách hàng là bắt buộc")
    .max(100, "Mã nhóm khách hàng không được vượt quá 100 ký tự")
    .regex(
      /^[A-Za-z0-9\-_~]+$/,
      "Mã chỉ được chứa các ký tự A-Z, 0-9, dấu -, _, hoặc ~."
    ),
  displayAs: z.string().min(1, "Tên hiển thị là bắt buộc"),
  description: z.string().optional(),
  sequence: z
    .number({
      invalid_type_error: "Thứ tự hiển thị phải là số nguyên dương",
    })
    .int("Thứ tự hiển thị phải là số nguyên")
    .min(1, "Thứ tự hiển thị phải lớn hơn 0")
    .optional(),
});

export type CustomerGroupFormValues = z.infer<typeof customerGroupSchema>;
export const PRODUCT_ALLOWED_PATTERN = /^[A-Za-z0-9._-]+$/;

// Create Customer validation schema
export const customerCreateSchema = z.object({
  name: z
    .string({ required_error: "Tên khách hàng không được để trống" })
    .min(1, "Tên khách hàng không được để trống")
    .max(200, "Tên khách hàng tối đa 200 ký tự"),
  phoneNumber: z
    .string({ required_error: "Số điện thoại không được để trống" })
    .min(1, "Số điện thoại không được để trống"),
  staff: z.string().optional(),
  isNewAddress: z.boolean().optional(),
  area: z.string().optional(),
  ward: z.string().optional(),
  address: z.string().optional(),
  customerGroup: z
    .string({ required_error: "Nhóm khách hàng là bắt buộc" })
    .min(1, "Nhóm khách hàng là bắt buộc"),
  customerType: z.string().optional(),
  birthDate: z.date().optional(),
  taxCode: z.string().optional(),
  note: z.string().max(500, "Ghi chú tối đa 500 ký tự").optional(),
  email: z.string().email("Email không hợp lệ").optional().or(z.literal("")),
});

export type CustomerCreateFormValues = z.infer<typeof customerCreateSchema>;

export const productCreateSchema = z.object({
  name: z
    .string({ required_error: "Tên sản phẩm không được để trống" })
    .min(1, "Tên sản phẩm không được để trống"),
  productCode: z
    .string({ required_error: "Mã sản phẩm không được để trống" })
    .min(1, "Mã sản phẩm không được để trống")
    .regex(PRODUCT_ALLOWED_PATTERN, "Chỉ cho phép ký tự A–Z a–z 0–9 . _ -"),
  barcode: z
    .string()
    .optional()
    .refine((val) => !val || PRODUCT_ALLOWED_PATTERN.test(val), {
      message: "Chỉ cho phép ký tự A–Z a–z 0–9 . _ -",
    }),
  sku: z
    .string()
    .optional()
    .refine((val) => !val || PRODUCT_ALLOWED_PATTERN.test(val), {
      message: "Chỉ cho phép ký tự A–Z a–z 0–9 . _ -",
    }),
  categoryId: z
    .array(z.string())
    .min(1, "Phân loại ngành hàng không được để trống"),
  uom: z
    .string({ required_error: "Đơn vị tính không được để trống" })
    .min(1, "Đơn vị tính không được để trống"),
  description: z.string().optional(),
  note: z.string().optional(),
  allowSale: z.boolean().default(true),
  attributes: z.array(z.object({
    attributeId: z.string().optional(),
    attribute: z.string().optional(),
    value: z.string().optional(),
  })).optional(),
});

export type ProductCreateFormValues = z.infer<typeof productCreateSchema>;

export const validateProductName = (name: string): string | undefined => {
  const trimmed = (name || "").trim();
  if (!trimmed) return "Tên sản phẩm không được để trống";
  return undefined;
};

export const validateProductCode = (code: string): string | undefined => {
  const trimmed = (code || "").trim();
  if (!trimmed) return "Mã sản phẩm không được để trống";
  if (!PRODUCT_ALLOWED_PATTERN.test(trimmed))
    return "Chỉ cho phép ký tự A–Z a–z 0–9 . _ -";
  return undefined;
};

export const validateBarcode = (barcode?: string): string | undefined => {
  if (!barcode) return undefined;
  const trimmed = barcode.trim();
  if (!PRODUCT_ALLOWED_PATTERN.test(trimmed))
    return "Chỉ cho phép ký tự A–Z a–z 0–9 . _ -";
  return undefined;
};

export const validateSku = (sku?: string): string | undefined => {
  if (!sku) return undefined;
  const trimmed = sku.trim();
  if (!PRODUCT_ALLOWED_PATTERN.test(trimmed))
    return "Chỉ cho phép ký tự A–Z a–z 0–9 . _ -";
  return undefined;
};

// Delivery info schema (POS delivery modal)
export const deliveryInfoSchema = z.object({
  receiverName: z
    .string({ required_error: "Tên người nhận không được để trống" })
    .min(1, "Tên người nhận không được để trống"),
  receiverPhone: z
    .string({ required_error: "Số điện thoại không được để trống" })
    .min(1, "Số điện thoại không được để trống"),
  address: z
    .string({ required_error: "Địa chỉ cụ thể không được để trống" })
    .min(1, "Địa chỉ cụ thể không được để trống"),
  deliveryDate: z.date().optional(),
  shippingUnit: z.string().optional(),
  shipper: z
    .string({ required_error: "Người giao hàng không được để trống" })
    .min(1, "Người giao hàng không được để trống"),
  shippingFee: z
    .preprocess((val) => {
      if (val === "" || val === undefined || val === null) return 0;
      const num = Number(val);
      return isNaN(num) ? undefined : num;
    }, z.number().min(0, "Phí vận chuyển không được âm").default(0))
    .optional(),
  note: z.string().max(500, "Ghi chú tối đa 500 ký tự").optional(),
});

export type DeliveryInfoFormValues = z.infer<typeof deliveryInfoSchema>;
