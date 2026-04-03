"use client";
import PageContainer from "@/components/layout/page-container";
import { BadgeCheck } from "lucide-react";
import UserSessionsListingPage from "@/features/system/user-management/user-session-management/[id]/user-sessions-listing";
import { useParams } from "next/navigation";
import { useGetAllUserSessionsQuery } from "@/store/features/userSession/userSessionApi";
import { useEffect } from "react";

export default function UserSessionsManagementPage() {
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined")
      return;
    document.title = "Quản lý phiên người dùng";
  }, []);

  const params = useParams();
  const userId = params.id as string;

  const { data: userSessionsResponse, isLoading } = useGetAllUserSessionsQuery({
    pageNum: 1,
    pageSize: 100,
    statuses: [],
    search: "",
  });
  const currentUser = userSessionsResponse?.data?.find(
    (user) => user.id === userId
  );
  const displayName =
    currentUser?.displayName || currentUser?.email || `User ${userId}`;

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-8">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <BadgeCheck className="w-8 h-8" />
          Quản lý phiên của người dùng:{" "}
          {isLoading ? "Đang tải..." : displayName}
        </h1>
        <UserSessionsListingPage />
      </div>
    </PageContainer>
  );
}
