import PageContainer from "@/components/layout/page-container";
import VoucherHistoryPage from "@/features/promotion-management/voucher/components/voucher-history/page";
export const metadata = {
  title: "Lịch sử sử dụng mã giảm giá",
};

export default async function Page() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full pt-2 pb-8">
        <VoucherHistoryPage />
      </div>
    </PageContainer>
  );
}
