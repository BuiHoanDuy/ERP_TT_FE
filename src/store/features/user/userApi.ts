import { createApi } from "@reduxjs/toolkit/query/react";
import {
  CreateUserFormData,
  User,
  UpdateUserInfoData,
  UpdateUserPasswordData,
  UserFormData,
  Role,
} from "@/types/user";
import {
  BaseResponse,
  PaginatedResponse,
  ExtendBaseSearchRequest,
} from "@/types/response";
import { UserExportRequest, UserImportResponse } from "@/types/userExcel";
import { customBaseQueryWithReauth } from "@/lib/api";

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["User"],
  endpoints: (builder) => ({
    getUsers: builder.query<PaginatedResponse<User>, ExtendBaseSearchRequest>({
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
        if (params.roles) searchParams.append("roles", params.roles);
        if (params.startDate)
          searchParams.append("startDate", params.startDate);
        if (params.endDate) searchParams.append("endDate", params.endDate);
        if (params.createdOn)
          searchParams.append("createdOn", params.createdOn);
        return {
          url: `/users/?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => {
        return response;
      },
      providesTags: ["User"],
    }),

    createUser: builder.mutation<BaseResponse<User>, UserFormData>({
      query: (data) => ({
        url: "/users",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    setInitialPassword: builder.mutation<
      BaseResponse<void>,
      { newPassword: string; token?: string }
    >({
      query: (data) => ({
        url: "/users/password",
        method: "PUT",
        body: data,
      }),
    }),

    updateUser: builder.mutation<
      BaseResponse<User>,
      { id: string; data: Partial<CreateUserFormData> }
    >({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    unlockUser: builder.mutation<BaseResponse<User>, { id: string }>({
      query: ({ id }) => ({
        url: `/users/unlock`,
        method: "PATCH",
        body: { id },
      }),
      invalidatesTags: ["User"],
    }),

    updateUserInfo: builder.mutation<
      BaseResponse<User>,
      { id: string; data: UpdateUserInfoData }
    >({
      query: ({ id, data }) => ({
        url: "/users",
        method: "PUT",
        body: { id, ...data },
      }),
      invalidatesTags: ["User"],
    }),

    updateUserPassword: builder.mutation<
      BaseResponse<void>,
      UpdateUserPasswordData
    >({
      query: (data) => ({
        url: "/users/password",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    resetPassword: builder.mutation<any, { id: string }>({
      query: ({ id }) => ({
        url: `/users/reset-password`,
        method: "POST",
        body: { id },
      }),
    }),

    deleteUser: builder.mutation<BaseResponse<void>, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["User"],
    }),

    importUsers: builder.mutation<UserImportResponse, FormData>({
      query: (formData) => ({
        url: "/users/import",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["User"],
    }),

    exportUsers: builder.mutation<Blob, UserExportRequest>({
      query: (data) => ({
        url: "/users/export",
        method: "POST",
        body: data,
        responseHandler: (response: any) => response.blob(),
      }),
    }),

    getImportTemplate: builder.mutation<Blob, void>({
      query: () => ({
        url: "/users/excel/template",
        method: "GET",
        responseHandler: (response: any) => response.blob(),
      }),
    }),
    getUserRole: builder.query<any, string>({
      query: (userId) => ({
        url: `/users/${userId}/role`,
        method: "GET",
      }),
      transformResponse: (response: BaseResponse<Role>) => response.data,
    }),
    assignRole: builder.mutation<
      any,
      { userId: string; roleId: string; expiresAt: string | null }
    >({
      query: ({ userId, ...body }) => ({
        url: `/users/${userId}/role`,
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useGetUsersQuery,
  useCreateUserMutation,
  useSetInitialPasswordMutation,
  useUpdateUserMutation,
  useUpdateUserInfoMutation,
  useUpdateUserPasswordMutation,
  useDeleteUserMutation,
  useImportUsersMutation,
  useResetPasswordMutation,
  useExportUsersMutation,
  useGetImportTemplateMutation,
  useLazyGetUserRoleQuery,
  useAssignRoleMutation,
  useUnlockUserMutation,
} = userApi;
