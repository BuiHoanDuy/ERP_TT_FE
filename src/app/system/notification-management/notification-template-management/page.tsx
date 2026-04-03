import PageContainer from "@/components/layout/page-container";
import { SearchParams } from "nuqs/server";
import { searchParamsCache } from "@/lib/searchparams";
import { Bell } from "lucide-react";
import NotificationTemplateListingPage from "@/features/system/notification-management/notification-template/notification-template-listing";

export const metadata = {
  title: "Quản lý mẫu thông báo",
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function NotificationTemplatePage(props: PageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Bell className="w-8 h-8" />
          Quản lý mẫu thông báo
        </h1>
        <NotificationTemplateListingPage />
      </div>
    </PageContainer>
  );
}
