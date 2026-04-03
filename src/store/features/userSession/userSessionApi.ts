import { createApi } from "@reduxjs/toolkit/query/react";
import {
  BaseResponse,
  BaseSearchRequest,
  PaginatedResponse,
} from "@/types/response";
import { customBaseQueryWithReauth } from "@/lib/api";
import { HistoryDevice } from "@/types/user-device";
import { Session, UserSession } from "@/types/user-sessions";

export const sessionApi = createApi({
  reducerPath: "sessionApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["UserSessions"],
  endpoints: (builder) => ({
    getAllUserSessions: builder.query<
      PaginatedResponse<Session>,
      {
        pageNum?: number;
        pageSize?: number;
        statuses?: string[];
        search?: string;
        sortBy?: "displayName" | "email" | "createdOn";
        sortOrder?: "asc" | "desc";
      }
    >({
      query: ({
        pageNum = 1,
        pageSize = 20,
        statuses = [],
        search = "",
        sortBy = "createdOn",
        sortOrder = "desc",
      }) => {
        const params = new URLSearchParams();
        params.append("pageNum", pageNum.toString());
        params.append("pageSize", pageSize.toString());
        if (statuses.length) params.append("statuses", statuses.join(","));
        if (search) params.append("search", search);
        if (sortBy) params.append("sortBy", sortBy);
        if (sortOrder) params.append("sortOrder", sortOrder);

        return {
          url: `/user-session/all-users-info?${params.toString()}`,
          method: "GET",
          credentials: "include",
        };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((session) => ({
                type: "UserSessions" as const,
                id: session.id,
              })),
              { type: "UserSessions" as const, id: "LIST" },
            ]
          : [{ type: "UserSessions" as const, id: "LIST" }],
    }),

    revokeAllSessions: builder.mutation<BaseResponse<void>, void>({
      query: () => ({
        url: "/user-session/revoke-sessions",
        method: "PUT",
        credentials: "include",
      }),
      invalidatesTags: [{ type: "UserSessions", id: "LIST" }],
    }),
    getSessionsByUserId: builder.query<
      PaginatedResponse<UserSession>,
      {
        userId: string;
        pageNum: number;
        pageSize: number;
        statuses?: string[];
        sortBy?: "createdOn" | "status" | "deviceType" | "ipAddress";
        sortOrder?: "asc" | "desc";
      }
    >({
      query: ({
        userId,
        pageNum,
        pageSize,
        statuses = [],
        sortBy = "createdOn",
        sortOrder = "desc",
      }) => {
        const params = new URLSearchParams();
        params.append("pageNum", pageNum.toString());
        params.append("pageSize", pageSize.toString());
        if (statuses.length) params.append("statuses", statuses.join(","));
        if (sortBy) params.append("sortBy", sortBy);
        if (sortOrder) params.append("sortOrder", sortOrder);

        return {
          url: `/user-session/user/${userId}/sessions?${params.toString()}`,
          method: "GET",
          credentials: "include",
        };
      },
      providesTags: (result, error, { userId }) =>
        result?.data
          ? [
              ...result.data.map((session) => ({
                type: "UserSessions" as const,
                id: session.id,
              })),
              { type: "UserSessions" as const, id: `USER-${userId}` },
            ]
          : [{ type: "UserSessions" as const, id: `USER-${userId}` }],
    }),

    revokeSessionById: builder.mutation<BaseResponse<void>, string>({
      query: (sessionId) => ({
        url: `/user-session/session/${sessionId}/revoke`,
        method: "PUT",
        credentials: "include",
      }),
      invalidatesTags: (result, error, sessionId) => [
        { type: "UserSessions", id: "LIST" },
        { type: "UserSessions", id: sessionId },
      ],
    }),
    getAllDevicesLogin: builder.query<
      PaginatedResponse<HistoryDevice>,
      BaseSearchRequest
    >({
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
        if (params?.status) searchParams.append("Status", params.status);

        return {
          url: `/user-session/all-user-devices?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: ["UserSessions"],
    }),
  }),
});

export const {
  useGetAllUserSessionsQuery,
  useRevokeAllSessionsMutation,
  useGetSessionsByUserIdQuery,
  useRevokeSessionByIdMutation,
  useGetAllDevicesLoginQuery,
} = sessionApi;
