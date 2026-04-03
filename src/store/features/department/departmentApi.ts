import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import {
  Department,
  GetAllDepartmentResponse,
  DepartmentApiResponse,
  CreateDepartmentResponse,
  UpdateDepartmentResponse,
  DepartmentDetailResponse,
} from "@/types/department";
import { PaginatedResponse } from "@/types/response";
import { UpdateDepartmentRequest } from "@/types/department-api";
interface CreateDepartmentRequest {
  code: string;
  name: string;
  parentId: string | null;
  level: number;
  departmentType: string;
  location?: string;
  description?: string;
  leaderId: string;
}

export const departmentApi = createApi({
  reducerPath: "departmentApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Department", "DepartmentApi"],
  endpoints: (builder) => ({
    // Paginated list
    getAllDepartments: builder.query<
      PaginatedResponse<Department>,
      GetAllDepartmentResponse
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

        return {
          url: `/departments?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Department"],
    }),

    // Tree/all list
    getAllDepartmentsTree: builder.query<DepartmentApiResponse, void>({
      query: () => ({
        url: "/departments/all",
        method: "GET",
      }),
      providesTags: ["DepartmentApi"],
    }),

    // Main (level-1) departments
    getMainDepartments: builder.query<DepartmentApiResponse, void>({
      query: () => ({
        url: "/departments/main",
        method: "GET",
      }),
      providesTags: ["DepartmentApi"],
    }),

    // Detail
    getDepartmentById: builder.query<DepartmentDetailResponse, string>({
      query: (id) => ({
        url: `/departments/${id}`,
        method: "GET",
      }),
      providesTags: ["DepartmentApi"],
    }),

    // Create
    createDepartment: builder.mutation<
      CreateDepartmentResponse,
      CreateDepartmentRequest
    >({
      query: (data) => ({
        url: "/departments",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["DepartmentApi", "Department"],
    }),

    // Update
    updateDepartment: builder.mutation<
      UpdateDepartmentResponse,
      { id: string; data: UpdateDepartmentRequest }
    >({
      query: ({ id, data }) => ({
        url: `/departments/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["DepartmentApi", "Department"],
    }),

    // Delete
    deleteDepartment: builder.mutation<DepartmentApiResponse, string>({
      query: (id) => ({
        url: `/departments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["DepartmentApi", "Department"],
    }),
  }),
});

export const {
  useGetAllDepartmentsQuery,
  useGetAllDepartmentsTreeQuery,
  useGetMainDepartmentsQuery,
  useGetDepartmentByIdQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} = departmentApi;
