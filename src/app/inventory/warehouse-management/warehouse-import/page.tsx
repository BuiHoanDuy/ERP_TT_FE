import PageContainer from "@/components/layout/page-container";
import WarehouseImportListingPage from "@/features/warehouse-import-management/warehouse-import-listing";
import { PackagePlus } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Nhập kho",
};

export default async function WarehouseImportManagementPage() {
  return (
        <PageContainer>
      <div className="container mx-auto min-w-full pt-2 pb-8">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <PackagePlus className="w-8 h-8" />
          Nhập kho
        </h1>
        <WarehouseImportListingPage />
      </div>
    </PageContainer>
  );
}
