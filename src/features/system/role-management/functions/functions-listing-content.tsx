/* eslint-disable @typescript-eslint/ban-types */
"use client";
import { ColumnDef } from "@tanstack/react-table";
import { Function } from "@/types/function";
import { FunctionsTable } from "./functions-tables";

export function FunctionListingContent({
  functions,
  totalFunctions,
  columns,
}: {
  functions: Function[];
  totalFunctions: number;
  columns: ColumnDef<Function, any>[];
  onAdd?: () => void;
}) {
  return (
    <div className="space-y-4">
      <FunctionsTable
        data={functions}
        totalItems={totalFunctions}
        columns={columns}
      />
    </div>
  );
}
