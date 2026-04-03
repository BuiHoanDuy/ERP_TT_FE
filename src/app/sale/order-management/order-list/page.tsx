import PageContainer from "@/components/layout/page-container";
import { OrderPage } from "@/features/sale/sale-order-management/order-management/order-page";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản lý đơn hàng",
};

export default async function OrderManagementPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full pt-2 pb-8">
        <OrderPage />
      </div>
    </PageContainer>
  );
}
