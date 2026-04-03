import PageContainer from "@/components/layout/page-container";
import { PromotionPage } from "@/features/promotion-management/promotion-setup/promotion/promotion-page";
import { TicketPercent } from "lucide-react";
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Thiết lập khuyến mãi",
};

export default async function PromotionSetupPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <TicketPercent className="w-8 h-8" />
          Thiết lập khuyến mãi
        </h1>
        <PromotionPage />
      </div>
    </PageContainer>
  );
}
