import PageContainer from "@/components/layout/page-container";
import CustomerGroupDetailPage from "@/features/sale/customer-group-management/customer-group-detail/page";

export const metadata = {
  title: "Chi tiết nhóm khách hàng",
};

export default async function Page() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <CustomerGroupDetailPage />
      </div>
    </PageContainer>
  );
}
