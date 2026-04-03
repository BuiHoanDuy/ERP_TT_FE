import PageContainer from "@/components/layout/page-container";
import { SupplierGroupPage } from "@/features/inventory/supplier-management/supplier-group/supplier-group-page";
import { IconBuildingWarehouse } from "@tabler/icons-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản lý nhóm nhà cung cấp",
};

export default async function SupplierGroupManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <IconBuildingWarehouse className="w-8 h-8" />
          Nhóm nhà cung cấp
        </h1>
        <SupplierGroupPage />
      </div>
    </PageContainer>
  );
}
