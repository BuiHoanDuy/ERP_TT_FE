"use client";
import React, { useMemo, useCallback, useEffect, useState } from "react";
import { createColumns } from "./user-sessions-tables/columns";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import { UserSessionsListingContent } from "./user-sessions-listing-content";
import { useDispatch } from "react-redux";
import { setUserNames } from "@/store/slices/userSlice";
import { useGetAllUserSessionsQuery } from "@/store/features/userSession/userSessionApi";

export default function UserSessionsListingPage() {
  const [pageNum, setPageNum] = useQueryState(
    "pageNum",
    parseAsInteger.withDefault(1)
  );
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const [search, setSearch] = useQueryState(
    "displayName",
    parseAsString.withDefault("")
  );
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [status, setStatus] = useQueryState(
    "status",
    parseAsString.withDefault("")
  );
  const [email, setEmail] = useQueryState(
    "Email",
    parseAsString.withDefault("")
  );
  const [displayName, setDisplayName] = useQueryState(
    "Name",
    parseAsString.withDefault("")
  );
  const [sort, setSort] = useQueryState("sort", parseAsString.withDefault(""));

  const [sortBy, setSortBy] = useState<"createdOn" | "email" | "displayName">(
    "createdOn"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const columns = useMemo(
    () => createColumns(pageNum, pageSize),
    [pageNum, pageSize]
  );

  useEffect(() => {
    if (!sort) {
      setSortBy("createdOn");
      setSortOrder("desc");
      return;
    }

    try {
      let sortArray;
      if (typeof sort === "object" && Array.isArray(sort)) {
        sortArray = sort;
      } else if (typeof sort === "string") {
        sortArray = JSON.parse(sort);
      } else if (typeof sort === "object") {
        sortArray = [sort];
      }

      if (Array.isArray(sortArray) && sortArray.length > 0) {
        const sortItem = sortArray[0];
        const columnId = sortItem.id || "createdOn";
        const isDesc = sortItem.desc || false;

        const columnToApiMap: Record<
          string,
          "createdOn" | "email" | "displayName"
        > = {
          CreatedOn: "createdOn",
          Email: "email",
          Name: "displayName",
          displayName: "displayName",
          email: "email",
          createdOn: "createdOn",
        };

        const apiSortBy = columnToApiMap[columnId] || "createdOn";
        const apiSortOrder = isDesc ? "desc" : "asc";

        setSortBy(apiSortBy);
        setSortOrder(apiSortOrder);
      } else {
        setSortBy("createdOn");
        setSortOrder("desc");
      }
    } catch (error) {
      setSortBy("createdOn");
      setSortOrder("desc");
    }
  }, [sort]);

  const processSearchParams = useCallback(() => {
    let finalSearch = search?.trim() || undefined;
    let finalSearchBy = searchBy || undefined;

    if (email?.trim()) {
      finalSearch = email.trim();
      finalSearchBy = "Email";
    } else if (displayName?.trim()) {
      finalSearch = displayName.trim();
      finalSearchBy = "Name";
    }

    return { search: finalSearch, searchBy: finalSearchBy };
  }, [search, searchBy, email, displayName]);

  const processStatuses = useCallback(() => {
    if (!status) return [];
    if (Array.isArray(status)) {
      return status.filter(Boolean);
    }
    return status.split(",").filter(Boolean);
  }, [status]);

  const apiParams = useMemo(() => {
    const { search: finalSearch, searchBy: finalSearchBy } =
      processSearchParams();
    const statuses = processStatuses();

    return {
      pageNum,
      pageSize,
      statuses: statuses as string[],
      search: finalSearch || "",
      ...(finalSearchBy && { searchBy: finalSearchBy }),
      sortBy,
      sortOrder,
    };
  }, [
    pageNum,
    pageSize,
    processSearchParams,
    processStatuses,
    sortBy,
    sortOrder,
  ]);

  const {
    data: userSessionsResponse,
    isLoading,
    error,
  } = useGetAllUserSessionsQuery(apiParams, {
    refetchOnMountOrArgChange: true,
  });
  const dispatch = useDispatch();

  useEffect(() => {
    if (userSessionsResponse?.data) {
      const map: Record<string, string> = {};
      userSessionsResponse.data.forEach((session) => {
        if (session.id && session.displayName) {
          map[session.id] = session.displayName;
        }
      });

      dispatch(setUserNames(map));
    }
  }, [userSessionsResponse, dispatch]);

  useEffect(() => {}, [apiParams]);

  const handleTableStateChange = useCallback(
    (state: any) => {
      if (state.pagination) {
        const { pageIndex, pageSize: newPageSize } = state.pagination;
        const newPageNum = pageIndex + 1;

        if (newPageNum !== pageNum) {
          setPageNum(newPageNum);
        }
        if (newPageSize !== pageSize) {
          setPageSize(newPageSize);
        }
      }

      if (state.columnFilters) {
        state.columnFilters.forEach((filter: any) => {
          const { id, value } = filter;

          if (id === "Email" && value !== email) {
            setEmail(value || "");
          } else if (id === "Name" && value !== displayName) {
            setDisplayName(value || "");
          } else if (id === "Status" && Array.isArray(value)) {
            const statusString = value.join(",");
            if (statusString !== status) {
              setStatus(statusString);
            }
          }
        });
      }

      if (state.globalFilter !== undefined && state.globalFilter !== search) {
        setSearch(state.globalFilter || "");
      }

      if (state.columnSorting) {
        const sortItem = state.columnSorting[0];
        if (sortItem) {
          const newSortArray = [
            {
              id: sortItem.id,
              desc: sortItem.desc,
            },
          ];
          const newSortString = JSON.stringify(newSortArray);
          setSort(newSortString);
        }
      }
    },
    [
      pageNum,
      pageSize,
      setPageNum,
      setPageSize,
      email,
      setEmail,
      displayName,
      setDisplayName,
      status,
      setStatus,
      search,
      setSearch,
      setSort,
    ]
  );

  return (
    <div>
      <UserSessionsListingContent
        userSessions={userSessionsResponse?.data ?? []}
        totalUserSessions={userSessionsResponse?.total ?? 0}
        columns={columns}
        onTableStateChange={handleTableStateChange}
        isLoading={isLoading}
        error={error}
      />
    </div>
  );
}
