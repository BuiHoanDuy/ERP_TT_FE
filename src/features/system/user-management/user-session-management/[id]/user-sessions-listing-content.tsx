"use client";
import { ColumnDef } from "@tanstack/react-table";
import { UserSession } from "@/types/user-sessions";
import { UserSessionsTable } from "./user-sessions-tables";

export function UserSessionsListingContent({
  userSessions,
  totalUserSessions,
  columns,
}: {
  userSessions: UserSession[];
  totalUserSessions: number;
  columns: ColumnDef<UserSession, any>[];
}) {
  return (
    <div className="space-y-4">
      <UserSessionsTable
        data={userSessions}
        totalItems={totalUserSessions}
        columns={columns}
      />
    </div>
  );
}
