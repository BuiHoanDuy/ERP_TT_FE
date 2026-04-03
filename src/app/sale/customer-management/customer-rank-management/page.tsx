import PageContainer from "@/components/layout/page-container";
import { CustomerRankPage } from "@/features/sale/customer-management/customer-rank/customer-rank-page";
import { IconUserCog } from "@tabler/icons-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản lý hạng khách hàng",
};

export default async function Page() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <IconUserCog className="w-8 h-8" />
          Quản lý hạng khách hàng
        </h1>
        <CustomerRankPage />
      </div>
    </PageContainer>
  );
}
