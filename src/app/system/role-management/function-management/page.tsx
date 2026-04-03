import PageContainer from "@/components/layout/page-container";
import FunctionsListingPage from "@/features/system/role-management/functions/functions-listing";
import { BadgeCheck } from "lucide-react";
export const metadata = {
  title: "Quản lý chức năng",
};

export default function FunctionsPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <BadgeCheck className="w-8 h-8" />
          Quản lý chức năng
        </h1>
        <FunctionsListingPage />
      </div>
    </PageContainer>
  );
}
