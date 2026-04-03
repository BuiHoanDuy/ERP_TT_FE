"use client";

import PageContainer from "@/components/layout/page-container";
import { WarehouseImportForm } from "@/features/warehouse-import-management/action-from/form";

export default function WarehouseImportCreatePage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full pt-2 pb-8">
        <WarehouseImportForm />
      </div>
    </PageContainer>
  );
}
