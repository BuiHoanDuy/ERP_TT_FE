"use client";

import { ModuleType } from "@/types/code";
import { CodeType } from "@/types/code-type";
import { CodeTypeTable } from "./code-type-table";

interface CodeTypeListingContentProps {
  data: CodeType[];
  groupName: string;
  totalItems?: number;
  statusCode?: ModuleType;
}

export function CodeTypeListingContent({
  data,
  groupName,
  totalItems,
  statusCode,
}: CodeTypeListingContentProps) {
  return (
    <div className="space-y-4">
      <CodeTypeTable
        data={data}
        groupName={groupName}
        totalItems={totalItems ?? 0}
        statusCode={statusCode}
      />
    </div>
  );
}
