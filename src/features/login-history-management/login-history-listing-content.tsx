"use client";

import { ColumnDef } from "@tanstack/react-table";
import { HistoryDevice } from "@/types/user-device";
import { LoginHistoryTable } from "./login-history-tables";

export function LoginHistoryListingContent({
  historyDevices,
  totalUserDevices,
  columns,
}: {
  historyDevices: HistoryDevice[];
  totalUserDevices: number;
  columns: ColumnDef<HistoryDevice, any>[];
}) {
  return (
    <div className="space-y-4">
      <LoginHistoryTable
        data={historyDevices}
        totalItems={totalUserDevices}
        columns={columns}
      />
    </div>
  );
}
