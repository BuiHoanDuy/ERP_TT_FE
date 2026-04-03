// app/dashboard/user-device-management/page.tsx
"use client";

import UserDeviceListingPage from "./components/user-device-listing";

export default function UserDeviceManagementPage() {
  return (
    <div className="space-y-4">
      <UserDeviceListingPage />
    </div>
  );
}
