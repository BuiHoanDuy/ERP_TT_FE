import PageContainer from "@/components/layout/page-container";
import VouchersListingPage from "@/features/promotion-management/voucher/components/voucher-listing";
import { TicketPercent } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản lý phiếu giảm giá",
};

export default async function VoucherManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full pt-2 pb-8">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <TicketPercent className="w-8 h-8" />
          Quản lý phiếu giảm giá
        </h1>
        <VouchersListingPage />
      </div>
    </PageContainer>
  );
}
