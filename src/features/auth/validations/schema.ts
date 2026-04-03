import { z } from "zod";

export const emailSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Vui lòng nhập email" })
    .email({ message: "Vui lòng nhập email hợp lệ (ví dụ: ten@domain.com)" }),
});

export const passwordSchema = z
  .string()
  .min(8, { message: "Vui lòng nhập mật khẩu" })
  .max(128, { message: "Tối đa 128 ký tự" })
  .refine((val) => !/\s/.test(val), {
    message: "Không được chứa khoảng trắng",
  })
  .refine((val) => /[A-Z]/.test(val), {
    message: "Phải chứa ít nhất 1 chữ hoa",
  })
  .refine((val) => /[a-z]/.test(val), {
    message: "Phải chứa ít nhất 1 chữ thường",
  })
  .refine((val) => /\d/.test(val), {
    message: "Phải chứa ít nhất 1 số",
  })
  .refine((val) => /[!@#$%^&*(),.?":{}|<>]/.test(val), {
    message: "Phải chứa ít nhất 1 ký tự đặc biệt",
  });

export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, { message: "Mã OTP phải gồm 6 chữ số" })
    .regex(/^\d{6}$/, { message: "Mã OTP phải là số" }),
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, { message: "Vui lòng xác nhận mật khẩu" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp với mật khẩu mới.",
    path: ["confirmPassword"],
  });

export type EmailSchema = z.infer<typeof emailSchema>;
export type OtpSchema = z.infer<typeof otpSchema>;
export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordFormValues = ResetPasswordSchema;
