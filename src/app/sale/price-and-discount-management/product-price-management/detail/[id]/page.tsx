"use client";

import ProductPriceListingPage from "@/features/sale/price-and-discount-management/product-price-management/product-price-detail-view/product-price-listing";
import { useParams, useRouter } from "next/navigation";
import { useGetActiveProductPricesQuery } from "@/store/features/productPrice/productPriceApi";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { PriceModal } from "@/components/modal/price-modal";
import PageContainer from "@/components/layout/page-container";

export default function ProductPriceDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);

  const {
    data: activePrices,
    isFetching,
    refetch,
  } = useGetActiveProductPricesQuery(
    {
      productId: id as string,
      params: { pageNum: 1, pageSize: 1 },
    },
    { skip: !id }
  );

  const productName = activePrices?.data?.[0]?.Name;
  const category = activePrices?.data?.[0]?.Category;

  const handleBackToList = () => {
    router.push("/sale/price-and-discount-management/product-price-management");
  };

  const handleAddNewPrice = () => {
    setIsPriceModalOpen(true);
  };

  const handlePriceModalClose = () => {
    setIsPriceModalOpen(false);
  };

  const handlePriceSuccess = () => {
    refetch();
  };

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center">
            {isFetching
              ? "Đang tải..."
              : `Chi tiết giá sản phẩm "${productName || id}"`}
          </h1>
          <Button onClick={handleBackToList} className="bg-primary text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại danh sách
          </Button>
        </div>
        <ProductPriceListingPage onAddNewPrice={handleAddNewPrice} />

        <PriceModal
          isOpen={isPriceModalOpen}
          onClose={handlePriceModalClose}
          productId={id as string}
          productName={productName || ""}
          category={category || ""}
          onSuccess={handlePriceSuccess}
        />
      </div>
    </PageContainer>
  );
}
