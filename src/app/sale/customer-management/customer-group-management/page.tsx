import PageContainer from "@/components/layout/page-container";
import React from "react";
import CustomerGroupListingPage from "@/features/sale/customer-group-management/customer-group-listing";
import { IconUserCog } from "@tabler/icons-react";

export const metadata = {
  title: "Quản lý nhóm khách hàng",
};

export default function CustomerManagement() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <IconUserCog className="w-8 h-8" />
          Quản lý nhóm khách hàng
        </h1>
        <CustomerGroupListingPage />
      </div>
    </PageContainer>
  );
}
