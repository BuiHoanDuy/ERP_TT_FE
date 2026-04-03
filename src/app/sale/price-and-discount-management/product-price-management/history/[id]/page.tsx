"use client";

import ProductPriceListingPage from "@/features/sale/price-and-discount-management/product-price-management/product-price-history-view/product-price-listing";
import { useParams, useRouter } from "next/navigation";
import { useGetActiveProductPricesQuery } from "@/store/features/productPrice/productPriceApi";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/layout/page-container";

export default function ProductPriceHistoryPage() {
  const { id } = useParams();
  const router = useRouter();

  const { data: activePrices, isFetching } = useGetActiveProductPricesQuery(
    {
      productId: id as string,
      params: { pageNum: 1, pageSize: 1 },
    },
    { skip: !id }
  );

  const productName = activePrices?.data?.[0]?.Name;

  const handleBackToList = () => {
    router.push(`/sale/price-and-discount-management/product-price-management`);
  };

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            {isFetching
              ? "Đang tải..."
              : `Lịch sử giá sản phẩm "${productName || id}"`}
          </h1>
          <Button onClick={handleBackToList} className="bg-primary text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại danh sách
          </Button>
        </div>
        <ProductPriceListingPage />
      </div>
    </PageContainer>
  );
}
