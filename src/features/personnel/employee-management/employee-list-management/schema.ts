import { z } from "zod";
import { isValidPhoneNumber } from "react-phone-number-input";
import dayjs from "dayjs";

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

export const EmployeeSchema = z.object({
  employeeCode: z.string().optional(),
  linkedAccount: z.string().min(1, "Tài khoản liên kết là bắt buộc"),
  lastName: z.string().min(1, "Họ là bắt buộc"),
  firstName: z.string().min(1, "Tên là bắt buộc"),
  userName: z.string().optional(),
  dateOfBirth: z
    .string()
    .min(1, "Ngày sinh là bắt buộc")
    .refine(
      (val) => {
        if (!val) return false;
        const birthDate = dayjs(val);
        const today = dayjs();
        const age = today.diff(birthDate, "year");
        return age >= 12;
      },
      {
        message: "Nhân viên phải ít nhất 12 tuổi",
      }
    ),
  nationalId: z.string().min(1, "CMND/CCCD là bắt buộc"),
  phoneNumber: z
    .string()
    .min(1, "Số điện thoại là bắt buộc")
    .refine((val) => isValidPhoneNumber(val), {
      message: "Số điện thoại không hợp lệ hoặc thiếu mã quốc gia",
    }),
  email: z
    .string()
    .min(1, "Email là bắt buộc")
    .regex(
      /^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/,
      "Email không hợp lệ"
    ),
  address: z.string().min(1, "Địa chỉ là bắt buộc"),
  gender: z.enum(["Nam", "Nữ"], {
    required_error: "Vui lòng chọn giới tính",
  }),
  maritalStatus: z.enum(
    ["Độc thân", "Đã kết hôn", "Ly hôn", "Góa phụ/Góa chồng"],
    {
      required_error: "Vui lòng chọn tình trạng hôn nhân",
    }
  ),
});

export type RoleFormValues = z.infer<typeof RoleSchema>;
export type EmployeeFormValues = z.infer<typeof EmployeeSchema>;
