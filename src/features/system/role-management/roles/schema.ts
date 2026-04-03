import { z } from "zod";

export const RoleSchema = z.object({
  roleName: z
    .string()
    .min(1, "Tên vai trò là bắt buộc")
    .regex(
      /^[A-Za-z0-9]+$/,
      "Tên vai trò chỉ được chứa chữ và số, không chứa khoảng trắng và kí tự đặc biệt"
    ),
  description: z
    .string()
    .min(1, "Mô tả là bắt buộc")
    .max(500, "Tối đa 500 ký tự")
    .regex(/^[A-Za-zÀ-ỹ\s]+$/, "Mô tả chỉ được chứa chữ và khoảng trắng"),
});
export type RoleFormValues = z.infer<typeof RoleSchema>;
