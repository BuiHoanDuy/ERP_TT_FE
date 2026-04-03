"use client";

import React from "react";
import dynamic from "next/dynamic";
import PageContainer from "@/components/layout/page-container";

const CustomerListingPage = dynamic(
  () => import("@/features/sale/customer-list/customer-listing"),
  { ssr: false }
);

export default function CustomerManagement() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">QUẢN LÝ KHÁCH HÀNG</h2>
            <p className="text-sm text-muted-foreground">
              Hỗ trợ quản lý hồ sơ khách hàng
            </p>
          </div>
        </div>
        <CustomerListingPage />
      </div>
    </PageContainer>
  );
}
