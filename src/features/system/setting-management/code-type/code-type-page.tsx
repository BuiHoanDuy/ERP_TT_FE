"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useGetAllGroupsQuery,
  useGetCodeTypesByGroupQuery,
} from "@/store/features/code-type/codeTypeApi";
import { Skeleton } from "@/components/ui/skeleton";
import { GroupList } from "./code-type-table/group-list";
import { CodeTypeListingContent } from "./code-type-listing-content";
import { useSearchParams } from "next/navigation";
import { useGetStatusCodeQuery } from "@/store/features/code/codeApi";

export default function CodeTypePage() {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const search = searchParams.get("search") || "";
  const filterParam = searchParams.get("status") ?? "";
  const status: string[] | undefined = useMemo(() => {
    if (!filterParam) return undefined;

    const values = filterParam
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    return values.length > 0 ? values : undefined;
  }, [filterParam]);

  useEffect(() => {
    const pageNum = parseInt(searchParams.get("pageNum") || "1");
    const size = parseInt(searchParams.get("pageSize") || "10");
    setCurrentPage(pageNum);
    setPageSize(size);
  }, [searchParams]);

  const {
    data: groupsData,
    isLoading: isLoadingGroups,
    isError: isErrorGroups,
  } = useGetAllGroupsQuery();

  const {
    data: codeTypesData,
    isLoading: isLoadingCodeTypes,
    isError: isErrorCodeTypes,
  } = useGetCodeTypesByGroupQuery(
    {
      pageNum: currentPage,
      pageSize,
      group: selectedGroup || "",
      search: search,
      status: status,
    },
    { skip: !selectedGroup }
  );
  const { data: statusCode } = useGetStatusCodeQuery();

  const codeTypes = codeTypesData?.data || [];
  const totalCount = codeTypesData?.total || 0;
  if (isLoadingGroups) {
    return (
      <div className="container mx-auto p-4">
        <Skeleton className="h-10 w-full mb-4" />
        <div className="flex space-x-4">
          <Skeleton className="w-1/4 h-[calc(100vh-200px)]" />
          <Skeleton className="w-3/4 h-[calc(100vh-200px)]" />
        </div>
      </div>
    );
  }

  if (isErrorGroups) {
    return (
      <div className="container mx-auto p-4 text-destructive">
        Đã có lỗi xảy ra khi tải nhóm. Vui lòng thử lại sau.
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex space-x-4">
        <GroupList
          groups={groupsData?.data || []}
          onSelect={(group) => {
            setSelectedGroup(group);
            setCurrentPage(1);
          }}
          selectedGroup={selectedGroup!}
        />

        <div className="w-3/4 flex flex-col space-y-4">
          {!selectedGroup ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <p className="text-lg font-medium">Vui lòng chọn một nhóm!</p>
            </div>
          ) : isLoadingCodeTypes ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : isErrorCodeTypes ? (
            <div className="text-destructive">
              Đã có lỗi xảy ra khi tải dữ liệu. Vui lòng thử lại sau.
            </div>
          ) : (
            <CodeTypeListingContent
              data={codeTypes}
              groupName={selectedGroup}
              totalItems={totalCount}
              statusCode={statusCode}
            />
          )}
        </div>
      </div>
    </div>
  );
}
