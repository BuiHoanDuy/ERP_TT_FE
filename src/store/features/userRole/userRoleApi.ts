import { createApi } from "@reduxjs/toolkit/query/react";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import { BaseSearchRequest } from "@/types/request";
import { customBaseQueryWithReauth } from "@/lib/api";

export interface Role {
  id: string;
  name?: string | null;
  description?: string | null;
  isSystemRole: boolean;
  status?: string | null;
  createdOn?: Date | null;
  createdBy: string;
  modifiedOn?: Date | null;
  modifiedBy?: string | null;
}
export interface UserRoleResponse {
  id: string;
  userId: string;
  roleId: string;
  createdOn: Date | null;
  createdBy: string;
  expiresAt: Date | null;
  status: string;
  modifiedOn?: Date | null;
  modifiedBy?: string | null;
}

export const userRoleApi = createApi({
  reducerPath: "userRoleApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["UserRole", "Role"],
  endpoints: (builder) => ({
    getRoles: builder.query<PaginatedResponse<Role>, BaseSearchRequest>({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params?.search) searchParams.append("search", params.search);
        if (params?.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params?.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params?.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params?.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params?.searchBy) searchParams.append("searchBy", params.searchBy);
        if (params?.status) searchParams.append("status", params.status);

        return {
          url: `/roles?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => {
        return response;
      },
    }),
    getAvailableRoles: builder.query<any, void>({
      query: () => ({
        url: "/roles?pageNum=1&pageSize=100&status=ACT",
        method: "GET",
      }),
      providesTags: ["Role"],
      transformResponse: (response: BaseResponse<Role[]>) =>
        response.data || [],
    }),
  }),
});

export const { useGetRolesQuery, useGetAvailableRolesQuery } = userRoleApi;
