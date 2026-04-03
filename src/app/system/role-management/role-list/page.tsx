import PageContainer from "@/components/layout/page-container";
import { BadgeCheck } from "lucide-react";
import RolesListingPage from "@/features/system/role-management/roles/roles-listing";
export const metadata = {
  title: "Danh sách vai trò",
};

export default async function RoleManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <BadgeCheck className="w-8 h-8" />
          Danh sách vai trò
        </h1>
        <RolesListingPage />
      </div>
    </PageContainer>
  );
}
