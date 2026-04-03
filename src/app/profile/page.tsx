import PageContainer from "@/components/layout/page-container";
import ProfileViewPage from "@/features/profile/profile-view-page";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hồ sơ người dùng",
};

export default async function Page() {
  return (
    <PageContainer>
      <ProfileViewPage />
    </PageContainer>
  );
}
