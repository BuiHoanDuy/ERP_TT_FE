import { customBaseQueryWithReauth } from "@/lib/api";
import { createApi } from "@reduxjs/toolkit/query/react";
import { Device } from "@/types/device";
import { UserDeviceStats, UserDeviceSearchRequest } from "@/types/user-device";
import { PaginatedResponse } from "@/types/response";

export const deviceApi = createApi({
  reducerPath: "deviceApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Device"],
  endpoints: (builder) => ({
    saveDevice: builder.mutation<
      any,
      { deviceId: string; deviceType: string; appName: string } | void
    >({
      query: (body) => ({
        url: "/device",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Device"],
    }),
    markDeviceAsTrusted: builder.mutation<
      any,
      { deviceId: string; userId: string }
    >({
      query: (body) => ({
        url: "/device",
        method: "PATCH",
        body,
      }),
    }),
    getAllDevicesOfUser: builder.query<
      Device[],
      {
        pageNum?: number;
        pageSize?: number;
        search?: string;
        sortBy?: string;
        sortDirection?: "asc" | "desc";
        status?: string;
      }
    >({
      query: (params) => ({
        url: "/device",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => {
        return response.data;
      },
      providesTags: ["Device"],
    }),
    revokeDevice: builder.mutation<any, string>({
      query: (deviceId) => ({
        url: `/device/${deviceId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Device"],
    }),
    getUserDevices: builder.query<
      PaginatedResponse<UserDeviceStats>,
      UserDeviceSearchRequest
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
        if (params.status) searchParams.append("status", params.status);

        return {
          url: `/device/user-devices?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => {
        return response;
      },
      providesTags: ["Device"],
    }),
    getUserDevicesByUsername: builder.query<
      PaginatedResponse<Device>,
      {
        username: string;
        pageNum?: number;
        pageSize?: number;
        search?: string;
        status?: string;
        deviceType?: string;
        appName?: string;
        sortBy?: string;
        sortDirection?: "asc" | "desc";
      }
    >({
      query: ({ username, ...params }) => {
        const searchParams = new URLSearchParams();

        if (params.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params.search) searchParams.append("search", params.search);
        if (params.status) searchParams.append("status", params.status);
        if (params.deviceType)
          searchParams.append("deviceType", params.deviceType);
        if (params.appName) searchParams.append("appName", params.appName);
        if (params.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);

        const queryString = searchParams.toString();
        const url = queryString
          ? `/device/user-devices/${username}/devices?${queryString}`
          : `/device/user-devices/${username}/devices`;

        return {
          url,
          method: "GET",
        };
      },
      transformResponse: (response: any) => {
        return response;
      },
      providesTags: ["Device"],
    }),
    revokeDeviceByAdmin: builder.mutation<
      any,
      { userId: string; deviceId: string }
    >({
      query: (body) => ({
        url: `/device/user-devices/revoke`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Device"],
    }),
    revokeDeviceWith2FA: builder.mutation<
      any,
      {
        id: string;
        method?: string;
        provider?: string;
        code?: string;
        token?: string;
        value?: string;
      }
    >({
      query: (body) => ({
        url: "/device/revoke-with-2fa",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Device"],
    }),
  }),
});

export const {
  useSaveDeviceMutation,
  useGetAllDevicesOfUserQuery,
  useRevokeDeviceMutation,
  useMarkDeviceAsTrustedMutation,
  useGetUserDevicesQuery,
  useGetUserDevicesByUsernameQuery,
  useRevokeDeviceByAdminMutation,
  useRevokeDeviceWith2FAMutation,
} = deviceApi;
