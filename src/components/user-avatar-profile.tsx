"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/types/user";
import { useGetAvatarQuery } from "@/store/features/userProfile/userProfileApi";

interface UserAvatarProfileProps {
  user: User;
  className?: string;
}

export function UserAvatarProfile({ user, className }: UserAvatarProfileProps) {
  const { data: avatarUrl } = useGetAvatarQuery();

  const initials =
    user.displayName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <Avatar className={className}>
      <AvatarImage
        src={avatarUrl || ""}
        alt={user.userName}
        onError={(e) => {
          const target = e.target as HTMLImageElement;
          target.style.display = "none";
        }}
      />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
}
