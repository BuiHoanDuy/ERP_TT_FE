import { createApi } from "@reduxjs/toolkit/query/react";
import {
  EmployeePosition,
  EmployeePositionData,
  EmployeePositionResponse,
} from "@/types/employee-position";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import { customBaseQueryWithReauth } from "@/lib/api";

export const employeePositionApi = createApi({
  reducerPath: "employeePositionApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["EmployeePosition"],
  endpoints: (builder) => ({
    getEmployeePositions: builder.query<
      PaginatedResponse<EmployeePositionData>,
      EmployeePosition
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params.search) searchParams.append("search", params.search);
        if (params.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params.searchBy) searchParams.append("searchBy", params.searchBy);
        if (params.status) searchParams.append("status", params.status);

        if (params.positionId)
          searchParams.append("positionId", params.positionId);
        if (params.departmentId)
          searchParams.append("departmentId", params.departmentId);
        if (params.startDateFrom)
          searchParams.append("startDateFrom", params.startDateFrom);
        if (params.startDateTo)
          searchParams.append("startDateTo", params.startDateTo);

        return {
          url: `/employee-positions?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["EmployeePosition"],
    }),
    createEmployeePosition: builder.mutation<
      BaseResponse<EmployeePositionResponse>,
      EmployeePosition
    >({
      query: (data) => ({
        url: "/employee-positions",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["EmployeePosition"],
    }),
  }),
});

export const {
  useGetEmployeePositionsQuery,
  useCreateEmployeePositionMutation,
  // useUpdateEmployeePositionMutation,
  // useDeleteEmployeePositionMutation,
} = employeePositionApi;
