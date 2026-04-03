import PageContainer from "@/components/layout/page-container";

import EmployeePositionListingPage from "@/features/employee-position/employee-position-listing";
import { SearchParams } from "nuqs/server";
import { searchParamsCache } from "@/lib/searchparams";
import { Users } from "lucide-react";

export const metadata = {
  title: "Phân công vị trí",
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function EmployeePositionPage(props: PageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Users className="w-8 h-8" />
          Phân công vị trí
        </h1>
        <EmployeePositionListingPage />
      </div>
    </PageContainer>
  );
}
