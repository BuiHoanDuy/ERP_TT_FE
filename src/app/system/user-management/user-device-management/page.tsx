import PageContainer from "@/components/layout/page-container";
import UserDeviceManagementView from "@/features/system/user-management/user-device-management/user-device-management-page";
import { SearchParams } from "nuqs/server";
import { searchParamsCache } from "@/lib/searchparams";
import { Smartphone } from "lucide-react";
export const metadata = {
  title: "Quản lý thiết bị",
};
type PageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function UserDeviceManagementPage(props: PageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Smartphone className="w-8 h-8" />
          Quản lý thiết bị
        </h1>
        <UserDeviceManagementView />
      </div>
    </PageContainer>
  );
}
