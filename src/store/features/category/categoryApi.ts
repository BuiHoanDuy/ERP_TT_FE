import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import {
  BaseResponse,
  BaseSearchRequest,
  PaginatedResponse,
} from "@/types/response";
import {
  CategoryCreateRequest,
  CategoryData,
  CategoryListFilters,
  CategoryUpdateRequest,
} from "@/types/category";

export const categoryApi = createApi({
  reducerPath: "categoryApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Category"],
  endpoints: (builder) => ({
    getCategories: builder.query<
      PaginatedResponse<CategoryData>,
      Partial<BaseSearchRequest & CategoryListFilters>
    >({
      query: (params) => {
        const p = params || {};
        const queryParams = new URLSearchParams();
        if (p.search) queryParams.append("search", p.search);
        if (p.searchBy) queryParams.append("searchBy", p.searchBy);
        if (p.sortBy) queryParams.append("sortBy", p.sortBy);
        if (p.sortDirection)
          queryParams.append("sortDirection", p.sortDirection);
        if (p.pageNum) queryParams.append("pageNum", String(p.pageNum));
        if (p.pageSize) queryParams.append("pageSize", String(p.pageSize));
        if (p.startDate) queryParams.append("startDate", p.startDate);
        if (p.endDate) queryParams.append("endDate", p.endDate);
        if (p.status) queryParams.append("status", p.status);
        if (p.level != null) queryParams.append("level", String(p.level));
        return { url: `/categories?${queryParams.toString()}`, method: "GET" };
      },
      transformResponse: (response: PaginatedResponse<CategoryData>) =>
        response,
      providesTags: () => [{ type: "Category", id: "LIST" }],
    }),
    getAllCategories: builder.query<
      PaginatedResponse<CategoryData>,
      { pageNum: number; pageSize: number }
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        queryParams.append("pageNum", String(params.pageNum));
        queryParams.append("pageSize", String(params.pageSize));
        return {
          url: `/categories/all?${queryParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: PaginatedResponse<CategoryData>) =>
        response,
      providesTags: () => [{ type: "Category", id: "ALL" }],
    }),
    getCategoryChildren: builder.query<CategoryData[], string>({
      query: (id) => ({ url: `/categories/${id}/children`, method: "GET" }),
      transformResponse: (response: BaseResponse<CategoryData[]>) =>
        response?.data ?? [],
      providesTags: () => [{ type: "Category", id: "LIST" }],
    }),
    getCategoryById: builder.query<CategoryData | undefined, string>({
      query: (id) => ({ url: `/categories/${id}`, method: "GET" }),
      transformResponse: (response: BaseResponse<CategoryData>) =>
        response?.data ?? undefined,
      providesTags: () => [{ type: "Category", id: "LIST" }],
    }),
    createCategory: builder.mutation<
      BaseResponse<CategoryData>,
      CategoryCreateRequest
    >({
      query: (body) => ({ url: `/categories`, method: "POST", body }),
      invalidatesTags: () => [{ type: "Category", id: "LIST" }],
    }),
    updateCategory: builder.mutation<
      BaseResponse<CategoryData>,
      { id: string; body: CategoryUpdateRequest }
    >({
      query: ({ id, body }) => ({
        url: `/categories/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_res, _err, arg) => [
        { type: "Category", id: "LIST" },
        { type: "Category", id: arg.id },
      ],
    }),
    deleteCategory: builder.mutation<BaseResponse<null>, { id: string }>({
      query: ({ id }) => ({ url: `/categories/${id}`, method: "DELETE" }),
      invalidatesTags: () => [{ type: "Category", id: "LIST" }],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetAllCategoriesQuery,
  useGetCategoryChildrenQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;
