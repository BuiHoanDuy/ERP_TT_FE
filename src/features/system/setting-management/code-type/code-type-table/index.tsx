"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { useSearchParams, useRouter } from "next/navigation";
import { CodeType } from "@/types/code-type";
import { createCodeTypeColumns } from "./column";
import { useCallback } from "react";
import { ModuleType } from "@/types/code";

interface CodeTypeTableProps {
  data: CodeType[];
  groupName: string;
  totalItems: number;
  statusCode?: ModuleType;
}

export function CodeTypeTable({
  data,
  groupName,
  totalItems,
  statusCode,
}: CodeTypeTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const pageNum = parseInt(searchParams.get("pageNum") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "10");
  const pageCount = pageSize ? Math.ceil(totalItems / pageSize) : 0;

  const handleCodeManage = useCallback(
    (codeType: CodeType) => {
      const encodedName = encodeURIComponent(codeType.Name);
      const url = `/system/setting-management/code-type-management/${encodedName}?codeTypeId=${codeType.Id}`;
      router.push(url);
    },
    [router]
  );

  const columns = createCodeTypeColumns(
    pageNum,
    pageSize,
    statusCode!,
    handleCodeManage
  );

  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    onPaginationChange: (updater) => {
      const newPagination =
        typeof updater === "function"
          ? updater({ pageIndex: pageNum - 1, pageSize })
          : updater;

      const params = new URLSearchParams(searchParams);
      params.set("pageNum", (newPagination.pageIndex + 1).toString());
      params.set("pageSize", newPagination.pageSize.toString());
      router.push(`?${params.toString()}`);
    },
  });

  if (!pageSize) return null;

  return (
    <div className="w-full p-4 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">
        Danh sách loại danh mục &quot;{groupName}&quot;
      </h3>
      <DataTable table={table} totalRecords={totalItems}>
        <DataTableToolbar table={table} />
      </DataTable>
    </div>
  );
}
