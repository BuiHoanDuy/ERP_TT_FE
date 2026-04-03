import { toast } from "sonner";

/**
 * Xử lý lỗi validate trả về từ backend (chuẩn JSON API với errors là object)
 * @param errorObject Đối tượng lỗi từ backend (thường là err.data.errors)
 * @param options.showToast (mặc định true) - Có hiển thị toast không
 * @param options.setError (tùy chọn) - Hàm setError của react-hook-form nếu muốn hiển thị lỗi trên field
 */
export function handleValidationError(
  errorObject: any,
  options?: {
    showToast?: boolean;
    setError?: (
      field: string,
      error: { type: "manual"; message: string }
    ) => void;
  }
) {
  const { showToast = true, setError } = options || {};

  if (!errorObject || typeof errorObject !== "object") return;

  Object.entries(errorObject).forEach(([field, errors]) => {
    if (Array.isArray(errors)) {
      errors.forEach((message) => {
        if (showToast) toast.error(message);
        if (setError) {
          setError(field, { type: "manual", message });
        }
      });
    }
  });
}
