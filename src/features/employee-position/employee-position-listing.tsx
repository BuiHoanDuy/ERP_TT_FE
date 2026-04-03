"use client";

import { useSearchParams } from "next/navigation";
import { useGetEmployeePositionsQuery } from "@/store/features/employee-position/employeePositionApi";
import { EmployeePosition } from "@/types/employee-position";
import { EmployeePositionListingContent } from "./employee-position-listing-content";
import { createColumns } from "./employee-position-table/columns";
import React, { useMemo, useCallback, useState, useEffect } from "react";
import { useGetBasePositionsQuery } from "@/store/features/position/positionApi";
import { useGetAllDepartmentsQuery } from "@/store/features/department/departmentApi";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { CreateEmployeePositionModal } from "./components/modals/create-employee-position-modal";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";

export default function EmployeePositionListingPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isResetting, setIsResetting] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    const hasParams = searchParams.toString() !== "";
    const reloadKey = "employee-position-reload-check";
    const wasReloaded = !sessionStorage.getItem(reloadKey);

    if (!isInitialized) {
      if (hasParams && wasReloaded) {
        setIsResetting(true);
        router.replace(window.location.pathname);
      }
      sessionStorage.setItem(reloadKey, "true");
      setIsInitialized(true);
    }

    return () => {
      sessionStorage.removeItem(reloadKey);
    };
  }, [router, searchParams, isInitialized]);

  useEffect(() => {
    if (isResetting && searchParams.toString() === "") {
      setIsResetting(false);
    }
  }, [searchParams, isResetting]);

  const pageNum = parseInt(searchParams.get("pageNum") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "10");
  const sort = searchParams.get("sort") || "";
  const fullName = searchParams.get("fullName") || "";
  const positionId = searchParams.get("position") || "";
  const departmentId = searchParams.get("department") || "";
  const startDateFrom = searchParams.get("startDateFrom") || "";
  const startDateTo = searchParams.get("startDateTo") || "";

  const { data: positionsData } = useGetBasePositionsQuery();
  const { data: departmentsData } = useGetAllDepartmentsQuery({});

  const handleDateChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    params.set("pageNum", "1");
    router.replace(`?${params.toString()}`);
  };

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
        return { sortBy: "", sortDirection: "asc" };
      }
    },
    []
  );

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  const handleResetFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("position");
    params.delete("department");
    params.delete("startDateFrom");
    params.delete("startDateTo");
    params.delete("fullName");
    params.set("pageNum", "1");
    router.replace(`?${params.toString()}`);
  };

  const filters: EmployeePosition = useMemo(
    () => ({
      pageNum,
      pageSize,
      sortBy,
      sortDirection,
      search: fullName || undefined,
      positionId: positionId || undefined,
      departmentId: departmentId || undefined,
      startDateFrom: startDateFrom || undefined,
      startDateTo: startDateTo || undefined,
    }),
    [
      pageNum,
      pageSize,
      sortBy,
      sortDirection,
      fullName,
      positionId,
      departmentId,
      startDateFrom,
      startDateTo,
    ]
  );

  const { data: employeePositionsResponse, refetch } =
    useGetEmployeePositionsQuery(filters);

  const positionOptions = useMemo(
    () =>
      (positionsData?.data || [])
        .filter((pos) => pos.id && pos.title)
        .map((pos) => ({ label: pos.title!, value: pos.id! })),
    [positionsData]
  );
  const departmentOptions = useMemo(
    () =>
      (departmentsData?.data || [])
        .filter((dep) => dep.id && dep.name)
        .map((dep) => ({ label: dep.name!, value: dep.id! })),
    [departmentsData]
  );

  const columns = useMemo(
    () => createColumns(pageNum, pageSize, positionOptions, departmentOptions),
    [pageNum, pageSize, positionOptions, departmentOptions]
  );

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  if (
    !positionOptions.length ||
    !departmentOptions.length ||
    !employeePositionsResponse
  ) {
    return <div>No data</div>;
  } else {
    return (
      <div key={searchParams.toString()}>
        <div className="flex flex-wrap gap-4 mb-6 items-end">
          <div className="flex flex-col gap-1 w-40 lg:w-56">
            <label className="text-sm font-medium text-gray-700">
              Chọn thời gian
            </label>
            <DateRangePicker
              from={startDateFrom ? new Date(startDateFrom) : undefined}
              to={startDateTo ? new Date(startDateTo) : undefined}
              className="w-full h-8 leading-none"
              onFromChange={(date) =>
                handleDateChange(
                  "startDateFrom",
                  date ? dayjs(date).format("YYYY-MM-DD") : ""
                )
              }
              onToChange={(date) =>
                handleDateChange(
                  "startDateTo",
                  date ? dayjs(date).format("YYYY-MM-DD") : ""
                )
              }
              onApply={(from, to) => {
                const params = new URLSearchParams(searchParams.toString());
                if (from)
                  params.set("startDateFrom", dayjs(from).format("YYYY-MM-DD"));
                else params.delete("startDateFrom");
                if (to)
                  params.set("startDateTo", dayjs(to).format("YYYY-MM-DD"));
                else params.delete("startDateTo");
                params.set("pageNum", "1");
                router.replace(`?${params.toString()}`);
              }}
              placeholder="Chọn khoảng thời gian"
            />{" "}
          </div>

          <Button
            type="button"
            className="h-8 px-3 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium border border-gray-300 transition self-end"
            onClick={handleResetFilters}
            cursor
          >
            Đặt lại bộ lọc
          </Button>
        </div>
        <EmployeePositionListingContent
          employees={employeePositionsResponse?.data || []}
          totalEmployees={employeePositionsResponse?.total || 0}
          columns={columns}
          onAdd={() => setIsCreateModalOpen(true)}
        />

        <CreateEmployeePositionModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={handleRefresh}
        />
      </div>
    );
  }
}
