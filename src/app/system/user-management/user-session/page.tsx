import PageContainer from "@/components/layout/page-container";
import { BadgeCheck } from "lucide-react";
import UserSessionsListingPage from "@/features/system/user-management/user-session-management/user-sessions-listing";
export const metadata = {
  title: "Lịch sử hoạt động",
};

export default async function UserSessionsManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <BadgeCheck className="w-8 h-8" />
          Lịch sử hoạt động
        </h1>
        <UserSessionsListingPage />
      </div>
    </PageContainer>
  );
}
