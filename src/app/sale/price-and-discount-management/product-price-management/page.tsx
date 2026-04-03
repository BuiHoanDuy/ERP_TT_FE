import PageContainer from "@/components/layout/page-container";
import { SearchParams } from "nuqs/server";
import { searchParamsCache } from "@/lib/searchparams";
import { CircleDollarSign } from "lucide-react";
import ProductPriceListingPage from "@/features/sale/price-and-discount-management/product-price-management/product-price-view/product-price-listing";

export const metadata = {
  title: "Quản lý giá sản phẩm",
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function ProductPricePage(props: PageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  return (
    <PageContainer>
      <div className="container mx-auto py-1 px-4">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <CircleDollarSign className="w-8 h-8" />
          Quản lý giá sản phẩm
        </h1>
        <ProductPriceListingPage />
      </div>
    </PageContainer>
  );
}
