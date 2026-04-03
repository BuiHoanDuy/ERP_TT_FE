import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import {
  SupplierGroup,
  SupplierGroupBody,
  SupplierRes,
  Supplier,
  CreateSupplier,
  UpdateSupplier,
  SupplierType,
} from "@/types/supplier";
import { Code } from "@/types/code";

export const supplierApi = createApi({
  reducerPath: "supplierApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Supplier"],
  endpoints: (builder) => ({
    getSupplierGroup: builder.query<
      PaginatedResponse<SupplierGroup>,
      SupplierRes
    >({
      query: (params) => {
        const {
          pageNum = 1,
          pageSize = 10,
          sortBy,
          sortDirection,
          keyword,
          searchBy,
        } = params || {};

        const queryParams = new URLSearchParams();

        if (keyword) queryParams.append("keyword", keyword);
        if (searchBy) queryParams.append("searchBy", searchBy);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortDirection) queryParams.append("sortDirection", sortDirection);
        queryParams.append("pageNum", pageNum.toString());
        queryParams.append("pageSize", pageSize.toString());
        if (params.status) queryParams.append("status", params.status);

        return {
          url: `/supplier/group/?${queryParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),

    // Supplier Type
    getSupplierType: builder.query<
      PaginatedResponse<SupplierType>,
      SupplierRes | void
    >({
      query: (params) => {
        const {
          pageNum = 1,
          pageSize = 10,
          sortBy,
          sortDirection,
          keyword,
          searchBy,
        } = (params as SupplierRes) || ({} as SupplierRes);

        const queryParams = new URLSearchParams();

        if (keyword) queryParams.append("keyword", keyword);
        if (searchBy) queryParams.append("searchBy", searchBy);
        if (sortBy) queryParams.append("sortBy", sortBy as any);
        if (sortDirection)
          queryParams.append("sortDirection", sortDirection as any);
        queryParams.append("pageNum", pageNum.toString());
        queryParams.append("pageSize", pageSize.toString());
        if ((params as SupplierRes)?.status)
          queryParams.append("status", (params as SupplierRes).status!);

        return {
          url: `/supplier/type/?${queryParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    addSupplierType: builder.mutation<
      BaseResponse<any>,
      {
        body: {
          Code: string;
          Description?: string;
          DisplayAs: string;
          CodeTypeId: string;
        };
      }
    >({
      query: ({ body }) => ({
        url: `/supplier/type`,
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    deleteSupplierType: builder.mutation<BaseResponse<any>, { id: string }>({
      query: ({ id }) => ({
        url: `/supplier/type/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),

    addSupplierGroup: builder.mutation<
      BaseResponse<Code>,
      { body: SupplierGroupBody }
    >({
      query: ({ body }) => ({
        url: `/supplier/group`,
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    updateSupplierGroup: builder.mutation<
      BaseResponse<Code>,
      { id: string; body: SupplierGroupBody }
    >({
      query: ({ id, body }) => ({
        url: `/supplier/group/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    deleteSupplierGroup: builder.mutation<BaseResponse, { id: string }>({
      query: ({ id }) => ({
        url: `/supplier/group/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    getSupplierAll: builder.query<PaginatedResponse<Supplier>, SupplierRes>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.search) searchParams.append("search", params.search);
        if (params.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params.searchBy) searchParams.append("searchBy", params.searchBy);
        if (params.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params.status) searchParams.append("status", params.status);
        if (params.supplierGroup)
          searchParams.append("supplierGroup", params.supplierGroup);
        return {
          url: `/supplier/?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    addSupplier: builder.mutation<
      BaseResponse<Supplier>,
      { body: CreateSupplier }
    >({
      query: ({ body }) => ({
        url: "/supplier",
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    updateSupplier: builder.mutation<
      BaseResponse<Supplier>,
      { id: string; body: UpdateSupplier }
    >({
      query: ({ id, body }) => ({
        url: `/supplier/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    deleteSupplier: builder.mutation<BaseResponse<null>, { id: string }>({
      query: ({ id }) => ({
        url: `/supplier/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    updateSupplierType: builder.mutation<
      BaseResponse<Code>,
      {
        id: string;
        body: {
          Code: string;
          Description?: string;
          DisplayAs: string;
          CodeTypeId: string;
        };
      }
    >({
      query: ({ id, body }) => ({
        url: `/supplier/type/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [{ type: "Supplier", id: "LIST" }],
    }),
    getActiveSuppliers: builder.query<any, void>({
      query: () => {
        return {
          url: `/supplier/active`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: ["Supplier"],
    }),
  }),
});

export const {
  useGetSupplierGroupQuery,
  useAddSupplierGroupMutation,
  useUpdateSupplierGroupMutation,
  useDeleteSupplierGroupMutation,
  useGetSupplierAllQuery,
  useAddSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
  useGetSupplierTypeQuery,
  useAddSupplierTypeMutation,
  useDeleteSupplierTypeMutation,
  useUpdateSupplierTypeMutation,
  useGetActiveSuppliersQuery,
} = supplierApi;
