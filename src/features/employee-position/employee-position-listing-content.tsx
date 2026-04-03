"use client";

import { EmployeePositionTable } from "./employee-position-table";
import { ColumnDef } from "@tanstack/react-table";
import { EmployeePositionData } from "@/types/employee-position";

export function EmployeePositionListingContent({
  employees,
  totalEmployees,
  columns,
  onAdd,
}: {
  employees: EmployeePositionData[];
  totalEmployees: number;
  columns: ColumnDef<EmployeePositionData, any>[];
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
  onAdd?: () => void;
}) {
  return (
    <div className="space-y-4">
      <EmployeePositionTable
        data={employees}
        totalItems={totalEmployees}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
