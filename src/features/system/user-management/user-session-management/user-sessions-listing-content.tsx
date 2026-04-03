"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Session } from "@/types/user-sessions";
import { UserSessionsTable } from "./user-sessions-tables";

interface UserSessionsListingContentProps {
  userSessions: Session[];
  totalUserSessions: number;
  columns: ColumnDef<Session>[];
  onTableStateChange?: (state: any) => void;
  initialPagination?: {
    pageIndex: number;
    pageSize: number;
  };
  isLoading?: boolean;
  error?: any;
}

export function UserSessionsListingContent({
  userSessions,
  totalUserSessions,
  columns,
}: UserSessionsListingContentProps) {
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
