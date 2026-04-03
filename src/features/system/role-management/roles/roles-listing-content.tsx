"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Role } from "@/types/role";
import { RolesTable } from "./roles-tables";

export function RolesListingContent({
  roles,
  totalRoles,
  columns,
  onAdd,
}: {
  roles: Role[];
  totalRoles: number;
  columns: ColumnDef<Role, any>[];
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
  onAdd?: () => void;
}) {
  return (
    <div className="space-y-4">
      <RolesTable
        data={roles}
        totalItems={totalRoles}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
