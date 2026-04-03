/* eslint-disable @typescript-eslint/ban-types */
"use client";

import React, { useMemo, useCallback, useState } from "react";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";

import { useGetFunctionsQuery } from "@/store/features/function/functionApi";
import {
  useGetModulesQuery,
  useGetCategoriesQuery,
} from "@/store/features/code/codeApi";

import { createColumns } from "./functions-tables/columns";
import { FunctionListingContent } from "./functions-listing-content";

import { Function } from "@/types/function";

import { ChevronRight, ChevronLeft, Home } from "lucide-react";

export default function FunctionListingPage() {
  // Query state from URL
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [module] = useQueryState("module", parseAsString.withDefault(""));
  const [category] = useQueryState("category", parseAsString.withDefault(""));
  const [level] = useQueryState("level", parseAsInteger.withDefault(1));
  const [pid] = useQueryState("pid", parseAsString.withDefault(""));
  const [name] = useQueryState("name", parseAsString.withDefault(""));
  const [description] = useQueryState(
    "description",
    parseAsString.withDefault("")
  );

  const [breadcrumb, setBreadcrumb] = useState<Function[]>([]);

  const { data: modulesData, isLoading: isLoadingModules } = useGetModulesQuery(
    undefined,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const { data: categoriesData, isLoading: isLoadingCategories } =
    useGetCategoriesQuery(undefined, {
      refetchOnMountOrArgChange: true,
    });

  const loading = isLoadingModules || isLoadingCategories;

  const moduleOptions = useMemo(
    () =>
      modulesData?.data?.map((m) => ({
        label: m.Description,
        value: m.Code,
      })) ?? [],
    [modulesData]
  );

  const categoryOptions = useMemo(
    () =>
      categoriesData?.data?.map((c) => ({
        label: c.Description,
        value: c.Code,
      })) ?? [],
    [categoriesData]
  );

  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "createdOn", sortDirection: "desc" };
      }
      try {
        let sortArray: { id: string; desc: boolean }[];
        if (Array.isArray(sortParam)) {
          sortArray = sortParam;
        } else if (typeof sortParam === "string") {
          sortArray = JSON.parse(sortParam);
        } else {
          return { sortBy: "", sortDirection: "asc" };
        }
        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "", sortDirection: "asc" };
        }
        const { id, desc } = sortArray[0];
        return {
          sortBy: id,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "", sortDirection: "asc" };
      }
    },
    []
  );

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  const trimmedSearch = useMemo(() => {
    if (search?.trim()) return search.trim();
    if (name?.trim()) return name.trim();
    if (description?.trim()) return description.trim();
    return undefined;
  }, [search, name, description]);

  // Filters for API
  const filters = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: trimmedSearch || undefined,
      sortBy: sortBy || undefined,
      sortDirection: sortDirection || undefined,
      status: status || undefined,
      module: module || undefined,
      category: category || undefined,
      pid: pid || undefined,
      level: pid ? undefined : level,
    }),
    [
      pageNum,
      pageSize,
      trimmedSearch,
      sortBy,
      sortDirection,
      status,
      module,
      category,
      pid,
      level,
    ]
  );

  const { data: functionsResponse } = useGetFunctionsQuery(filters);

  // Handle breadcrumbs and drill-down
  const handleShowChildren = useCallback((func: Function) => {
    setBreadcrumb((prev) => [...prev, func]);
    history.replaceState(null, "", `?pid=${func.id}&pageNum=1`);
  }, []);

  const handleBreadcrumbClick = (index: number) => {
    const newBreadcrumb = breadcrumb.slice(0, index + 1);
    setBreadcrumb(newBreadcrumb);
    const parent = newBreadcrumb[index];
    history.replaceState(null, "", `?pid=${parent?.id}&pageNum=1`);
  };

  const handleGoBack = () => {
    if (breadcrumb.length === 0) return;
    const newBreadcrumb = breadcrumb.slice(0, -1);
    setBreadcrumb(newBreadcrumb);
    const newParent = newBreadcrumb.at(-1);
    history.replaceState(null, "", `?pid=${newParent?.id || ""}&pageNum=1`);
  };

  const handleGoHome = () => {
    setBreadcrumb([]);
    history.replaceState(null, "", "?pageNum=1");
  };

  const getSafeLevel = useCallback(
    (func: Function) => Number(func.level) || 0,
    []
  );

  const columns = useMemo(
    () =>
      createColumns({
        pagination: { pageIndex: pageNum - 1, pageSize },
        moduleOptions,
        categoryOptions,
        handleShowChildren,
        getSafeLevel,
      }),
    [
      pageNum,
      pageSize,
      moduleOptions,
      categoryOptions,
      handleShowChildren,
      getSafeLevel,
    ]
  );
  if (!loading)
    return (
      <div className="space-y-4">
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <button
                onClick={handleGoHome}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-primary hover:bg-white rounded-md transition-all duration-200 border border-transparent hover:border-gray-200 hover:shadow-sm"
                title="Về trang chủ"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Gốc</span>
              </button>

              {breadcrumb.map((func, index) => (
                <div key={func.id} className="flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <button
                    onClick={() => handleBreadcrumbClick(index)}
                    className={`px-3 py-1.5 text-sm rounded-md transition-all duration-200 border border-transparent hover:border-gray-200 hover:shadow-sm truncate max-w-[150px] sm:max-w-[200px] ${
                      index === breadcrumb.length - 1
                        ? "text-primary font-semibold bg-white border-primary/20"
                        : "text-gray-700 hover:text-primary hover:bg-white"
                    }`}
                    title={func.name}
                  >
                    {func.name}
                  </button>
                </div>
              ))}
            </div>

            {breadcrumb.length > 0 && (
              <button
                onClick={handleGoBack}
                className="ml-4 flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-primary hover:bg-white rounded-md transition-all duration-200 border border-gray-200 hover:border-primary/30 hover:shadow-sm"
                title="Quay lại"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Quay lại</span>
              </button>
            )}
          </div>
        </div>

        <FunctionListingContent
          functions={functionsResponse?.data || []}
          totalFunctions={functionsResponse?.total || 0}
          columns={columns}
        />
      </div>
    );
}
