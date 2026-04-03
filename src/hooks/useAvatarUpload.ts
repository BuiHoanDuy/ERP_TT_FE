import { useRef } from "react";
import { toast } from "sonner";
import { validateImageFile } from "@/utils/validation";
import { useUploadAvatarMutation } from "@/store/features/userProfile/userProfileApi";

export function useAvatarUpload(refetch: () => void) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadAvatar, { isLoading }] = useUploadAvatarMutation();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateImageFile(file);
    if (error) return toast.error(error);

    const formData = new FormData();
    formData.append("image", file);

    try {
      await uploadAvatar(formData).unwrap();
      toast.success("Tải ảnh lên thành công!");
      refetch();
    } catch (error: any) {
      if (
        error.data?.code === "ERR_UPLOAD_FAILED" ||
        error.data?.statusCode === 500
      ) {
        toast.error("Đã xảy ra lỗi, vui lòng thử lại sau");
      } else {
        toast.error(
          error.data?.message ||
            "Lỗi khi tải ảnh lên. Vui lòng kiểm tra định dạng file hoặc kết nối mạng."
        );
      }
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  return { fileInputRef, handleFileChange, triggerFileInput, isLoading };
}
