import PageContainer from "@/components/layout/page-container";
import { SupplierTypeListingPage } from "@/features/inventory-management/supplier-management/supplier-type/supplier-type-listing";
import { IconBuildingWarehouse } from "@tabler/icons-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Loại nhà cung cấp",
};

export default async function SupplierTypeManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <IconBuildingWarehouse className="w-8 h-8" />
          Loại nhà cung cấp
        </h1>
        <SupplierTypeListingPage />
      </div>
    </PageContainer>
  );
}
