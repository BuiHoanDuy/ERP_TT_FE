import PageContainer from "@/components/layout/page-container";
import ProductListingPage from "@/features/product-management/product-listing";
import { SearchParams } from "nuqs/server";
import { searchParamsCache } from "@/lib/searchparams";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản lý sản phẩm",
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function ProductManagementPage(props: PageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-8">
        <ProductListingPage />
      </div>
    </PageContainer>
  );
}
