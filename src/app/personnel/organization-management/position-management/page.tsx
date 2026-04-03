import PageContainer from "@/components/layout/page-container";

import { PositionPageClient } from "@/features/position-management/position-page";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản lý chức danh",
};

export default async function PositionManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Users className="w-8 h-8" />
          Quản lý chức danh
        </h1>
        <PositionPageClient />
      </div>
    </PageContainer>
  );
}
