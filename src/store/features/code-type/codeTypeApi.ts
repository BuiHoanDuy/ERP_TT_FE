import { PaginatedResponse } from "@/types/response";
import { customBaseQueryWithReauth } from "@/lib/api";
import { createApi } from "@reduxjs/toolkit/query/react";
import {
  CodeType,
  CodeTypeRequestParams,
  GroupListResponse,
} from "@/types/code-type";

export const codeTypeApi = createApi({
  reducerPath: "codeTypeApi",
  baseQuery: customBaseQueryWithReauth,
  endpoints: (builder) => ({
    getAllGroups: builder.query<GroupListResponse, void>({
      query: () => ({
        url: "/code-types/all-group",
        method: "GET",
        credentials: "include",
      }),
    }),
    getByCodeType: builder.query<CodeType, { codeType: string }>({
      query: ({ codeType }) => ({
        url: `/code-types/${codeType}`,
        method: "GET",
        credentials: "include",
      }),
    }),
    getCodeTypesByGroup: builder.query<
      PaginatedResponse<CodeType>,
      CodeTypeRequestParams
    >({
      query: (params?: CodeTypeRequestParams) => {
        const {
          pageNum = 1,
          pageSize = 10,
          sortBy,
          sortDirection,
          search,
          status,
          searchBy,
          group,
        } = params ?? {};

        const queryParams = new URLSearchParams();

        if (search) queryParams.append("search", search);
        if (searchBy) queryParams.append("searchBy", searchBy);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortDirection) queryParams.append("sortDirection", sortDirection);
        queryParams.append("pageNum", pageNum.toString());
        queryParams.append("pageSize", pageSize.toString());

        if (status) {
          if (Array.isArray(status)) {
            status.forEach((v) => queryParams.append("status", String(v)));
          } else {
            queryParams.append("status", String(status));
          }
        }

        if (group) queryParams.append("group", group);

        return {
          url: `/code-types/grouped?${queryParams.toString()}`,
          method: "GET",
          credentials: "include",
        };
      },
    }),
  }),
});

export const {
  useGetAllGroupsQuery,
  useGetCodeTypesByGroupQuery,
  useGetByCodeTypeQuery,
} = codeTypeApi;
