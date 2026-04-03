import { isValidPhoneNumber } from "react-phone-number-input";
import { z } from "zod";

export const userSchema = z.object({
  userName: z
    .string()
    .min(1, "Tên đăng nhập là bắt buộc")
    .regex(/^[A-Za-z0-9]+$/, "Chỉ cho phép kí tự từ a-z, A-Z và từ 0-9"),
  displayName: z
    .string()
    .min(1, "Tên hiển thị là bắt buộc")
    .max(200, "Tối đa 200 ký tự"),
  email: z
    .string()
    .max(255, "Email quá dài")
    .email("Địa chỉ email không hợp lệ"),
  status: z.string().optional(),
  phone: z.string().refine((val) => isValidPhoneNumber(val), {
    message: "Số điện thoại không hợp lệ hoặc thiếu mã quốc gia",
  }),
});

export type UserFormValues = z.infer<typeof userSchema>;

export const roleFormSchema = z.object({
  userId: z.string(),
  roleId: z.string().min(1, "Tên vai trò không được để trống"),
  isUnlimited: z.boolean().default(false),
  expiresAt: z.string().nullable(),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;
