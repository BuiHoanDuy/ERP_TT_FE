"use client";

import { DeviceTable } from "./DeviceTable";
import { ColumnDef } from "@tanstack/react-table";
import { Device } from "@/types/device";

export function UserDevicesListingContent({
  devices,
  totalDevices,
  columns,
}: {
  devices: Device[];
  totalDevices: number;
  columns: ColumnDef<Device, any>[];
}) {
  return (
    <div className="space-y-4">
      <DeviceTable data={devices} totalItems={totalDevices} columns={columns} />
    </div>
  );
}
