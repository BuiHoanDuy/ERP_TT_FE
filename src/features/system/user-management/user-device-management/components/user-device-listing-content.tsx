"use client";

import { UserDeviceTable } from "../user-device-table";
import { ColumnDef } from "@tanstack/react-table";
import { UserDeviceStats } from "@/types/user-device";

export function UserDeviceListingContent({
  userDevices,
  totalUserDevices,
  columns,
}: {
  userDevices: UserDeviceStats[];
  totalUserDevices: number;
  columns: ColumnDef<UserDeviceStats, any>[];
}) {
  return (
    <div className="space-y-4">
      <UserDeviceTable
        data={userDevices}
        totalItems={totalUserDevices}
        columns={columns}
      />
    </div>
  );
}
