import { createApi } from "@reduxjs/toolkit/query/react";
import {
  FunctionsResponse,
  AssignmentResponse,
  FunctionNode,
} from "@/types/role-function";
import { STATUS } from "@/utils/constants";
import { customBaseQueryWithReauth } from "@/lib/api";

export const roleFunctionApi = createApi({
  reducerPath: "roleFunctionApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["RoleFunction", "UserFunction", "AvailableFunctions"],
  endpoints: (builder) => ({
    // Get functions assigned to a role
    getFunctionsByRole: builder.query<
      FunctionsResponse,
      { roleId: string; status?: string }
    >({
      query: ({ roleId, status }) => {
        const queryParams = status
          ? `?status=${encodeURIComponent(status)}`
          : "";
        return `roles/${roleId}/functions${queryParams}`;
      },
      providesTags: (result, error, { roleId, status }) =>
        result ? [{ type: "RoleFunction", id: `${roleId}-${status}` }] : [],
    }),

    // Get functions available to a role
    getFunctionsAvailableByRole: builder.query<
      {
        succeeded: boolean;
        message: string;
        code: string;
        data: { data: FunctionNode[] };
        errors: any;
      },
      { roleId: string }
    >({
      query: ({ roleId }) => `roles/${roleId}/functions/available`,
      providesTags: (result, error, { roleId }) =>
        result ? [{ type: "AvailableFunctions", id: roleId }] : [],
    }),

    // Assign functions to a role
    assignFunctionsToRole: builder.mutation<
      AssignmentResponse,
      {
        roleId: string;
        functions: {
          functionId: string;
          create: boolean;
          read: boolean;
          update: boolean;
          delete: boolean;
        }[];
      }
    >({
      query: ({ roleId, functions }) => ({
        url: `roles/${roleId}/functions`,
        method: "POST",
        body: functions,
      }),
      invalidatesTags: ["RoleFunction"],
    }),

    // Get functions assigned to a user
    getFunctionsByUser: builder.query<FunctionsResponse, string>({
      query: (userId) => `users/${userId}/functions`,
      providesTags: (result, error, userId) =>
        result ? [{ type: "UserFunction", id: userId }] : [],
    }),

    // Update a single role function
    updateRoleFunction: builder.mutation<
      AssignmentResponse,
      {
        roleId: string;
        functionId: string;
        tableName?: string | null;
        create: boolean;
        read: boolean;
        update: boolean;
        delete: boolean;
        status?: string | null;
      }
    >({
      query: ({ roleId, ...body }) => ({
        url: `roles/${roleId}/functions`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { roleId }) => [
        { type: "RoleFunction", id: `${roleId}-${STATUS.ACTIVE}` },
        { type: "RoleFunction", id: `${roleId}-${STATUS.INACTIVE}` },
      ],
    }),

    // Remove a single role_function by id
    removeRoleFunction: builder.mutation<
      AssignmentResponse,
      { roleFunctionId: string; roleId: string }
    >({
      query: ({ roleFunctionId }) => ({
        url: `roles/functions/${roleFunctionId}`,
        method: "DELETE",
      }),
    }),

    // Get functions by role and level (drill-down, flat list)
    getFunctionsByRoleAndLevel: builder.query<
      any[],
      { roleId: string; level?: string; functionId?: string }
    >({
      query: ({ roleId, level, functionId }) => {
        const params = new URLSearchParams();
        if (level) {
          params.append("level", level);
        }
        if (functionId) {
          params.append("functionId", functionId);
        }
        const queryString = params.toString();
        return `roles/${roleId}/functions${queryString ? `?${queryString}` : ""}`;
      },
    }),
  }),
});

export const {
  useGetFunctionsByRoleQuery,
  useGetFunctionsAvailableByRoleQuery,
  useAssignFunctionsToRoleMutation,
  useGetFunctionsByUserQuery,
  useUpdateRoleFunctionMutation,
  useRemoveRoleFunctionMutation,
  useGetFunctionsByRoleAndLevelQuery,
} = roleFunctionApi;
