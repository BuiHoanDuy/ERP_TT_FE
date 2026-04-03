"use client";
import { Button } from "@/components/ui/button";

import { useSignOutMutation } from "@/store/features/auth/authApi";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@/store/slices/authSlice";
import { RootState } from "@/store/store";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { UserAvatarProfile } from "../user-avatar-profile";
import { toast } from "sonner";

export function UserNav() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [logoutMutation] = useSignOutMutation();
  const dispatch = useDispatch();
  const router = useRouter();

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
      // The cache reset is handled in the mutation's onQueryStarted
      dispatch(logout());
      // Add a small delay to ensure cache is cleared before navigation
      setTimeout(() => {
        router.push("/auth/sign-in");
      }, 100);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <UserAvatarProfile user={user} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-56"
        align="end"
        sideOffset={10}
        forceMount
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm leading-none font-medium">
              {user.displayName}
            </p>
            <p className="text-muted-foreground text-xs leading-none">
              {user.userName}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => router.push("/profile")}>
            Hồ sơ
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              toast.warning("Tính năng đang phát triển, vui lòng quay lại sau!")
            }
          >
            Cài đặt
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => router.push("/profile/device-management")}
          >
            Quản lý thiết bị
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => router.push("/profile/login-history-management")}
          >
            Lịch sử đăng nhập
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>Đăng xuất</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
