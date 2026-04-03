"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CodeTable } from "./code-table";
import { CodeResponse } from "@/types/code";

interface CodeListingContentProps {
  codes: CodeResponse[];
  totalCodes: number;
  columns: ColumnDef<CodeResponse, unknown>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}

export function CodesListingContent({
  codes,
  totalCodes,
  columns,
  onAdd,
}: CodeListingContentProps) {
  return (
    <div className="space-y-4">
      <CodeTable
        data={codes}
        totalItems={totalCodes}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
