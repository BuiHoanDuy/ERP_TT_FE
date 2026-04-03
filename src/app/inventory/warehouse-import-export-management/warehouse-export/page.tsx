import PageContainer from "@/components/layout/page-container";
import { WarehouseExportPage } from "@/features/inventory/warehouse-import-export-management/warehouse-export-page";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Danh sách xuất kho",
};

export default async function Page() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full pt-2 pb-8">
        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
          Xuất kho
        </h1>
        <p className="mb-6">
          Theo dõi và quản lý xuất kho theo từng chi nhánh và kho hàng
        </p>
        <WarehouseExportPage />
      </div>
    </PageContainer>
  );
}
