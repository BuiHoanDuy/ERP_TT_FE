"use client";

import { NotificationTemplateTable } from "./notification-template-table";
import { ColumnDef } from "@tanstack/react-table";
import { NotificationTemplate } from "@/types/notification";

export function NotificationTemplateListingContent({
  notificationTemplates,
  totalTemplates,
  columns,
  onAdd,
}: {
  notificationTemplates: NotificationTemplate[];
  totalTemplates: number;
  columns: ColumnDef<NotificationTemplate, any>[];
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
  onAdd?: () => void;
}) {
  return (
    <div className="space-y-4">
      <NotificationTemplateTable
        data={notificationTemplates}
        totalItems={totalTemplates}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
