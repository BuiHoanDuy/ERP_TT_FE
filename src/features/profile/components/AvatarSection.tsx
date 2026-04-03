import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";

interface AvatarSectionProps {
  avatarUrl: string | undefined;
  displayName: string;
  username: string;
  triggerFileInput: () => void;
  isAvatarUploading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

/**
 * Component hiển thị ảnh đại diện và nút upload ảnh
 * @param props Các thuộc tính cần thiết để hiển thị và xử lý ảnh đại diện
 */
const defaultAvatar = `${process.env.NEXT_PUBLIC_MINIO_PUBLIC_URL}/browser/images/default-avatar.png`;
export function AvatarSection({
  avatarUrl,
  displayName,
  username,
  triggerFileInput,
  isAvatarUploading,
  fileInputRef,
  handleFileChange,
}: AvatarSectionProps) {
  return (
    <div className="relative">
      <Avatar className="h-24 w-24">
        <AvatarImage
          src={avatarUrl || defaultAvatar}
          alt="Avatar"
          className="h-full w-full object-cover rounded-full"
        />
        <AvatarFallback>
          {displayName?.slice(0, 2).toUpperCase() ||
            username?.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <button
        onClick={triggerFileInput}
        className="absolute bottom-0 right-0 bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-blue-600 disabled:opacity-50 cursor-pointer"
        disabled={isAvatarUploading}
      >
        {isAvatarUploading ? <Spinner /> : "✎"}
      </button>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/jpeg,image/png,image/jpg,image/heic,image/heif"
      />
    </div>
  );
}
