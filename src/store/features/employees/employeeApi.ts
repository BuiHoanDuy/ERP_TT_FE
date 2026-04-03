import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import type {
  Employee,
  GetEmployeesRequest,
  EmployeeFormData,
  CreateEmployeeRequest,
  BaseEmployee,
  EmployeeImportResponse,
} from "@/types/employee";
import { BaseResponse, PaginatedResponse } from "@/types/response";

export const employeeApi = createApi({
  reducerPath: "employeeApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Employees", "Employee"],
  endpoints: (builder) => ({
    getAllBaseEmployees: builder.query<
      BaseResponse<BaseEmployee[]>,
      { search?: string } | void
    >({
      query: (params) => {
        const sp = new URLSearchParams();
        if (params?.search) sp.append("search", params.search);
        const q = sp.toString();
        return {
          url: `/employees/search${q ? "?" + q : ""}`,
          method: "GET",
        };
      },
      providesTags: [{ type: "Employees", id: "BASE" }],
    }),

    getEmployees: builder.query<
      PaginatedResponse<Employee>,
      Partial<GetEmployeesRequest>
    >({
      query: (params = {}) => {
        const sp = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          const s = v != null ? String(v).trim() : "";
          if (s && s !== "null") sp.append(k, s);
        });
        const q = sp.toString();
        return `/employees${q ? "?" + q : ""}`;
      },
      transformResponse: (response: any) =>
        response?.data ? response : { data: [], total: 0 },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((e: Employee) => ({
                type: "Employee" as const,
                id: e.id,
              })),
              { type: "Employees", id: "LIST" },
            ]
          : [{ type: "Employees", id: "LIST" }],
    }),

    getEmployee: builder.query<Employee, string>({
      query: (id) => ({
        url: `/employees/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: (result, error, id) => [{ type: "Employee", id }],
    }),

    createEmployee: builder.mutation<
      BaseResponse<Employee>,
      CreateEmployeeRequest
    >({
      query: (body) => ({
        url: "/employees",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        { type: "Employees", id: "LIST" },
        { type: "Employees", id: "BASE" },
      ],
    }),

    updateEmployee: builder.mutation<
      BaseResponse<Employee>,
      { id: string } & Partial<EmployeeFormData>
    >({
      query: ({ id, ...body }) => ({
        url: `/employees/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Employee", id },
        { type: "Employees", id: "LIST" },
        { type: "Employees", id: "BASE" },
      ],
    }),

    deleteEmployee: builder.mutation<BaseResponse<void>, string>({
      query: (id) => ({
        url: `/employees/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Employee", id },
        { type: "Employees", id: "LIST" },
        { type: "Employees", id: "BASE" },
      ],
    }),

    updateEmployeeStatus: builder.mutation<
      BaseResponse<Employee>,
      { id: string; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/employees/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Employee", id },
        { type: "Employees", id: "LIST" },
        { type: "Employees", id: "BASE" },
      ],
    }),

    importEmployees: builder.mutation<
      BaseResponse<EmployeeImportResponse>,
      FormData
    >({
      query: (formData) => ({
        url: "/employees/excel/import",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "Employees", id: "LIST" }],
    }),

    exportEmployees: builder.mutation<Blob, GetEmployeesRequest>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "null") {
            if (Array.isArray(value)) {
              searchParams.append(key, value.join(","));
            } else {
              searchParams.append(key, String(value));
            }
          }
        });
        const q = searchParams.toString();
        return {
          url: `/employees/excel/export${q ? "?" + q : ""}`,
          method: "GET",
          responseHandler: (response) => response.blob(),
        };
      },
    }),

    getEmployeeImportTemplate: builder.mutation<Blob, void>({
      query: () => ({
        url: "/employees/excel/template",
        method: "GET",
        responseHandler: (response: any) => response.blob(),
      }),
    }),

    getLinkedEmployeeUserIds: builder.query<BaseResponse<string[]>, void>({
      query: () => ({
        url: "/employees/linked-user-ids",
        method: "GET",
      }),
      providesTags: [{ type: "Employees", id: "LINKED_IDS" }],
    }),

    getAllActiveEmployees: builder.query<BaseResponse<BaseEmployee[]>, void>({
      query: () => ({
        url: "/employees/all/active",
        method: "GET",
      }),
      providesTags: [{ type: "Employees", id: "ACTIVE" }],
    }),

    checkEmployeeByUserId: builder.query<
      BaseResponse<{
        isEmployee: boolean;
        id?: string;
        userId?: string;
        userName?: string;
        employeeCode?: string;
        firstName?: string;
        lastName?: string;
        fullName?: string;
        dateOfBirth?: string;
        gender?: string;
        nationalId?: string;
        address?: string;
        phone?: string;
        email?: string;
        maritalStatus?: string;
        status?: string;
        createdBy?: string;
        createdOn?: string;
        modifiedBy?: string | null;
        modifiedOn?: string | null;
      }>,
      string
    >({
      query: (userId) => ({
        url: `/employees/check/${userId}`,
        method: "GET",
      }),
      providesTags: [{ type: "Employee", id: "CHECK" }],
    }),
  }),
});

export const {
  useGetAllBaseEmployeesQuery,
  useGetEmployeesQuery,
  useGetEmployeeQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useUpdateEmployeeStatusMutation,
  useImportEmployeesMutation,
  useExportEmployeesMutation,
  useGetEmployeeImportTemplateMutation,
  useGetLinkedEmployeeUserIdsQuery,
  useGetAllActiveEmployeesQuery,
  useCheckEmployeeByUserIdQuery,
} = employeeApi;
