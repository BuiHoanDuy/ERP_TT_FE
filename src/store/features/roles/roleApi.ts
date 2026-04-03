import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  Role,
  GetRolesRequest,
  GetRolesResponse,
  CreateRoleRequest,
  UpdateRoleRequest,
} from "@/types/role";
import { customBaseQueryWithReauth } from "@/lib/api";
import { BaseResponse } from "@/types/response";

export const roleApi = createApi({
  reducerPath: "roleApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Roles", "Role"],
  endpoints: (builder) => ({
    getRoles: builder.query<GetRolesResponse, GetRolesRequest>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();

        if (params.shouldGetAll) {
          searchParams.append("shouldGetAll", String(params.shouldGetAll));
        }
        return {
          url: `/roles?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) =>
        response.data ? response : { data: [], total: 0 },

      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((role) => ({
                type: "Role" as const,
                id: role.id,
              })),
              { type: "Roles", id: "LIST" },
            ]
          : [{ type: "Roles", id: "LIST" }],
    }),

    getRole: builder.query<Role, string>({
      query: (id) => ({
        url: `/roles/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data ?? response,
      providesTags: (result, error, id) => [{ type: "Role", id }],
    }),

    createRole: builder.mutation<BaseResponse<Role>, CreateRoleRequest>({
      query: (body) => ({
        url: "/roles",
        method: "POST",
        body,
      }),
      transformResponse: (response: BaseResponse<Role>) => response,
      invalidatesTags: [{ type: "Roles", id: "LIST" }],
    }),

    updateRole: builder.mutation<BaseResponse<Role>, UpdateRoleRequest>({
      query: ({ id, data }) => ({
        url: `/roles/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: BaseResponse<Role>) => response,
      invalidatesTags: (result, error, { id }) => [
        { type: "Role", id },
        { type: "Roles", id: "LIST" },
      ],
    }),

    deleteRole: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/roles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Role", id },
        { type: "Roles", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetRolesQuery,
  useGetRoleQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} = roleApi;
