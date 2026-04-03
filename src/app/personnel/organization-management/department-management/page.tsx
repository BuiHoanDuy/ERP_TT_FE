import PageContainer from "@/components/layout/page-container";
import { DepartmentPageClient } from "@/features/department-management/department-page";
import { Folder } from "lucide-react";
export const metadata = {
  title: "Sơ đồ tổ chức",
};

export default function DepartmentManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Folder className="w-8 h-8" />
          Sơ đồ tổ chức
        </h1>
        <DepartmentPageClient />
      </div>
    </PageContainer>
  );
}
