import ProfileDevicePage from "@/features/profile/profile-device-management-page";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản lý thiết bị",
};

export default async function DeviceManagementPage() {
  return <ProfileDevicePage />;
}
