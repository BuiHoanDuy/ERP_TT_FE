"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Employee } from "@/types/employee";
import { RolesTable } from "./employee-tables";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";

export function EmployeesListingContent({
  employees,
  totalEmployees,
  columns,
  onAdd,
  onImport,
  startDate,
  endDate,
  onDateRangeChange,
  onResetFilters,
}: {
  employees: Employee[];
  totalEmployees: number;
  columns: ColumnDef<Employee, any>[];
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
  onAdd?: () => void;
  onImport?: () => void;
  startDate?: string;
  endDate?: string;
  onDateRangeChange?: (from?: Date, to?: Date) => void;
  onResetFilters?: () => void;
}) {
  // Create a key to force re-render when date range is reset
  const dateRangeKey = `${startDate || "empty"}-${endDate || "empty"}`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 mb-6 items-end">
        <div className="flex flex-col gap-1 min-w-[280px]">
          <label className="text-sm font-medium text-gray-700">
            Chọn thời gian tạo
          </label>
          <DateRangePicker
            key={dateRangeKey}
            from={startDate ? new Date(startDate) : undefined}
            to={endDate ? new Date(endDate) : undefined}
            onFromChange={(date) =>
              onDateRangeChange?.(date, endDate ? new Date(endDate) : undefined)
            }
            onToChange={(date) =>
              onDateRangeChange?.(
                startDate ? new Date(startDate) : undefined,
                date
              )
            }
            onApply={onDateRangeChange}
            placeholder="Chọn khoảng thời gian tạo"
            className="w-full h-8 leading-none"
          />
        </div>

        <Button
          type="button"
          className="h-9 px-3 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium border border-gray-300 transition self-end"
          onClick={onResetFilters}
        >
          Đặt lại bộ lọc
        </Button>
      </div>
      <RolesTable
        data={employees}
        totalItems={totalEmployees}
        columns={columns}
        onAdd={onAdd}
        onImport={onImport}
      />
    </div>
  );
}
