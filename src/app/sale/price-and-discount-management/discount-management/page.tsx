import PageContainer from "@/components/layout/page-container";
import { SearchParams } from "nuqs/server";
import { searchParamsCache } from "@/lib/searchparams";
import { Ticket } from "lucide-react";
import { DiscountManagementListing } from "@/features/discount-management/discount-management-listing";

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export const metadata = {
  title: "Chiết khấu",
};

export default async function DiscountManagementPage(props: PageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Ticket className="w-8 h-8" />
          Chiết khấu
        </h1>
        <DiscountManagementListing />
      </div>
    </PageContainer>
  );
}
