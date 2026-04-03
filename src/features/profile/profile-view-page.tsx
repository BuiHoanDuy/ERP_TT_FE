"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { debounce } from "lodash";
import { toast } from "sonner";
import dayjs from "dayjs";
import { useRouter, usePathname } from "next/navigation";
import { useDispatch } from "react-redux";
import {
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
} from "@/store/features/userProfile/userProfileApi";
import { useRevokeAllSessionsMutation } from "@/store/features/userSession/userSessionApi";
import { useSignOutMutation } from "@/store/features/auth/authApi";
import { logout } from "@/store/slices/authSlice";
import { useAvatarUpload } from "@/hooks/useAvatarUpload";
import { userProfileSchema, FormData } from "@/utils/validation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CalendarClock, CircleCheck, CircleX } from "lucide-react";
import { AvatarSection } from "./components/AvatarSection";
import { ProfileForm } from "./components/ProfileForm";
import { ProfilePasswordForm } from "@/features/profile/components/ProfilePasswordForm";
import { FormModal } from "@/components/ui/form-modal";
import { Button } from "@/components/ui/button";
import { TwoFactorManagement } from "./components/TwoFactorManagement";

function SkeletonLoader() {
  return (
    <div className="flex w-full flex-col space-y-4 p-4">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-1/3" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfileViewPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();

  // Show device management section if on the device management route
  const isDeviceManagementPage = pathname === "/profile/device-management";

  const [updateProfile] = useUpdateUserProfileMutation();
  const [revokeAllSessions, { isLoading: isRevoking }] =
    useRevokeAllSessionsMutation();
  const [logoutMutation] = useSignOutMutation();

  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showLogoutAllConfirm, setShowLogoutAllConfirm] = useState(false);

  const {
    data: user,
    isLoading: isProfileLoading,
    refetch,
  } = useGetUserProfileQuery();

  const {
    fileInputRef,
    handleFileChange,
    triggerFileInput,
    isLoading: isAvatarUploading,
  } = useAvatarUpload(() => {
    refetch();
  });

  const form = useForm<FormData>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: { displayName: "", phone: "", email: "" },
    mode: "onChange",
  });

  useEffect(() => {
    if (user) {
      form.reset({
        displayName: user.displayName || user.userName || "",
        phone: user.phone || "",
        email: user.email || "",
      });
    }
  }, [user, form]);

  const onSubmit = debounce(async (data: FormData) => {
    try {
      await updateProfile({
        displayName: data.displayName,
        phone: data.phone,
      }).unwrap();
      toast.success("Cập nhật hồ sơ thành công!");
      refetch();
    } catch (error: any) {
      toast.error(error.data?.message || "Lỗi khi cập nhật hồ sơ.");
    }
  }, 300);

  const handleRevokeSessions = async () => {
    try {
      await revokeAllSessions().unwrap();
      await logoutMutation().unwrap();
      dispatch(logout());
      router.push("/auth/sign-in");
    } catch {}
  };

  if (isProfileLoading) return <SkeletonLoader />;
  if (!user) return <p>Không tìm thấy dữ liệu hồ sơ.</p>;

  const isPasswordExpiringSoon =
    dayjs(user?.passwordExpiredOn).diff(dayjs(), "day") <= 3;

  return (
    <div className="flex w-full flex-col space-y-4 p-4">
      {/* Only show personal info and 2FA management if not on device management page */}
      {!isDeviceManagementPage && (
        <>
          <Card>
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Thông tin cá nhân</CardTitle>
              <div className="flex gap-2">
                <Dialog
                  open={showPasswordDialog}
                  onOpenChange={(v) => {
                    setShowPasswordDialog(v);
                    setShowLogoutAllConfirm(false);
                  }}
                >
                  <DialogTrigger asChild>
                    <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                      Đổi mật khẩu
                    </button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Đổi mật khẩu</DialogTitle>
                    </DialogHeader>
                    <ProfilePasswordForm
                      onSuccess={() => {
                        setShowPasswordDialog(false);
                        setShowLogoutAllConfirm(true);
                      }}
                      onCancel={() => setShowPasswordDialog(false)}
                    />
                  </DialogContent>
                </Dialog>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                        disabled={
                          !form.formState.isDirty || !form.formState.isValid
                        }
                        onClick={form.handleSubmit(onSubmit)}
                      >
                        Lưu
                      </button>
                    </TooltipTrigger>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col space-y-6 w-full">
              <div className="flex items-start space-x-4 w-full">
                <AvatarSection
                  avatarUrl={user.avatarUrl}
                  displayName={user.displayName}
                  username={user.userName}
                  triggerFileInput={triggerFileInput}
                  isAvatarUploading={isAvatarUploading}
                  fileInputRef={fileInputRef}
                  handleFileChange={handleFileChange}
                />

                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-bold break-words max-w-[800px] line-clamp-4">
                    {user.displayName || user.userName}
                  </h2>
                  <p className="text-gray-500 break-all">{user.email}</p>
                </div>
              </div>

              <ProfileForm form={form} onSubmit={onSubmit} />

              <div className="flex flex-col gap-2">
                <div className="flex gap-1 items-center">
                  {user.isEmailConfirm ? (
                    <>
                      <CircleCheck color="green" size={18} />
                      <div>Đã xác minh email</div>
                    </>
                  ) : (
                    <>
                      <CircleX color="red" size={18} />
                      <div>Tài khoản chưa xác minh email</div>
                      <div
                        className="text-blue-500 hover:text-blue-800 cursor-pointer"
                        onClick={() =>
                          toast.warning(
                            "Tính năng đang phát triển, vui lòng quay lại sau!"
                          )
                        }
                      >
                        👉 Xác minh ngay
                      </div>
                    </>
                  )}
                </div>
                <div className="flex gap-1 items-center">
                  {user.isPhoneConfirm ? (
                    <>
                      <CircleCheck color="green" size={18} />
                      <div>Đã xác minh số điện thoại</div>
                    </>
                  ) : (
                    <>
                      <CircleX color="red" size={18} />
                      <div>Tài khoản chưa xác minh số điện thoại</div>
                      <div
                        className="text-blue-500 hover:text-blue-800 cursor-pointer"
                        onClick={() =>
                          toast.warning(
                            "Tính năng đang phát triển, vui lòng quay lại sau!"
                          )
                        }
                      >
                        👉 Xác minh ngay
                      </div>
                    </>
                  )}
                </div>
                {user.passwordExpiredOn && (
                  <div className="flex gap-1 items-center">
                    <CalendarClock color="blue" size={18} />
                    <div>
                      Mật khẩu sẽ hết hạn vào lúc:{" "}
                      {dayjs(user.passwordExpiredOn).format(
                        "HH:mm:ss DD/MM/YYYY"
                      )}
                    </div>
                    {isPasswordExpiringSoon && (
                      <div
                        className="text-blue-500 hover:text-blue-800 cursor-pointer"
                        onClick={() => setShowPasswordDialog(true)}
                      >
                        👉 Đổi mật khẩu ngay
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          <TwoFactorManagement />
        </>
      )}

      <FormModal
        title="Đổi mật khẩu thành công"
        isOpen={showLogoutAllConfirm}
        onClose={() => setShowLogoutAllConfirm(false)}
        showFooter={false}
      >
        <div>Bạn có muốn đăng xuất khỏi thiết bị này không?</div>
        <div className="flex justify-end gap-2 mt-4">
          <Button
            className="px-4 py-2 rounded border"
            onClick={() => setShowLogoutAllConfirm(false)}
            disabled={isRevoking}
          >
            Không
          </Button>
          <Button
            className="px-4 py-2 rounded bg-red-500 text-white"
            onClick={handleRevokeSessions}
            disabled={isRevoking}
          >
            Có
          </Button>
        </div>
      </FormModal>
    </div>
  );
}
