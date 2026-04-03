import PageContainer from "@/components/layout/page-container";
import LoginHistoryManagementPage from "@/features/login-history-management/login-history-management-page";
import { History } from "lucide-react";
import { SearchParams } from "nuqs/server";
import { searchParamsCache } from "@/lib/searchparams";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản lý lịch sử đăng nhập",
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function LoginHistoryManagementPageView(props: PageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-8">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <History className="w-8 h-8" />
          Quản lý lịch sử đăng nhập
        </h1>
        <LoginHistoryManagementPage />
      </div>
    </PageContainer>
  );
}
