import PageContainer from "@/components/layout/page-container";
import { BadgeCheck } from "lucide-react";
import UserSessionsListingPage from "@/features/personnel/employee-management/employee-list-management/employee-listing";

export const metadata = {
  title: "Danh sách nhân viên",
};

export default async function EmployeeListManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <BadgeCheck className="w-8 h-8" />
          Danh sách nhân viên
        </h1>
        <UserSessionsListingPage />
      </div>
    </PageContainer>
  );
}
