/* eslint-disable @typescript-eslint/ban-types */
import { createApi } from "@reduxjs/toolkit/query/react";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import { Function, FunctionFormData } from "@/types/function";
import { customBaseQueryWithReauth } from "@/lib/api";

interface FunctionQueryParams {
  pageNum: number;
  pageSize: number;
  pid?: string;
  level?: number;
  search?: string;
  sortBy?: string;
  sortDirection?: string;
  module?: string;
  category?: string;
  status?: string;
}

export const functionApi = createApi({
  reducerPath: "functionApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Function"],
  endpoints: (builder) => ({
    getFunctions: builder.query<
      PaginatedResponse<Function>,
      FunctionQueryParams
    >({
      query: (params) => {
        const queryString = new URLSearchParams();

        queryString.append("pageNum", params.pageNum.toString());
        queryString.append("pageSize", params.pageSize.toString());

        if (params.pid) queryString.append("pid", params.pid);
        if (params.search) queryString.append("search", params.search);
        if (params.sortBy) queryString.append("sortBy", params.sortBy);
        if (params.sortDirection)
          queryString.append("sortDirection", params.sortDirection);
        if (params.module) queryString.append("module", params.module);
        if (params.category) queryString.append("category", params.category);
        if (params.level) queryString.append("level", params.level.toString());
        if (params.status) queryString.append("status", params.status);

        return {
          url: `/functions?${queryString.toString()}`,
          method: "GET",
          credentials: "include",
        };
      },
      providesTags: ["Function"],
    }),

    createFunction: builder.mutation<BaseResponse<Function>, FunctionFormData>({
      query: (body) => ({
        url: "/functions",
        method: "POST",
        body,
        credentials: "include",
      }),
      invalidatesTags: ["Function"],
    }),

    updateFunction: builder.mutation<
      BaseResponse<Function>,
      { id: string; data: FunctionFormData }
    >({
      query: ({ id, data }) => ({
        url: `/functions/${id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
      invalidatesTags: ["Function"],
    }),

    deleteFunction: builder.mutation<BaseResponse<null>, string>({
      query: (id) => ({
        url: `/functions/${id}`,
        method: "DELETE",
        credentials: "include",
      }),
      invalidatesTags: ["Function"],
    }),
  }),
});

export const {
  useGetFunctionsQuery,
  useCreateFunctionMutation,
  useUpdateFunctionMutation,
  useDeleteFunctionMutation,
} = functionApi;
