import { createApi } from "@reduxjs/toolkit/query/react";
import {
  WarehouseImport,
  WarehouseImportFormData,
  WarehouseImportSearchRequest,
  WarehouseImportResponse,
  WarehouseImportFilters,
  WarehouseImportDetail,
} from "@/types/warehouse-import";
import { BaseResponse } from "@/types/response";
import { customBaseQueryWithReauth } from "@/lib/api";

export const warehouseImportApi = createApi({
  reducerPath: "warehouseImportApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["WarehouseImport"],
  endpoints: (builder) => ({
    getWarehouseImports: builder.query<
      WarehouseImportResponse,
      WarehouseImportSearchRequest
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
        if (params.voucherStatus && Array.isArray(params.voucherStatus))
          searchParams.append("status", params.voucherStatus.join(","));

        if (params.paymentStatus)
          searchParams.append("paymentStatus", params.paymentStatus.join(","));
        if (params.supplierId && Array.isArray(params.supplierId))
          searchParams.append("supplierId", params.supplierId.join(","));
        if (params.employeeId)
          searchParams.append("employeeId", params.employeeId);
        if (params.dateFrom) searchParams.append("dateFrom", params.dateFrom);
        if (params.dateTo) searchParams.append("dateTo", params.dateTo);

        return {
          url: `/warehouse-import-vouchers?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["WarehouseImport"],
    }),

    getWarehouseImportById: builder.query<
      BaseResponse<WarehouseImport>,
      string
    >({
      query: (id) => ({
        url: `/warehouse-import-vouchers/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "WarehouseImport", id }],
    }),

    getWarehouseImportDetail: builder.query<
      BaseResponse<WarehouseImportDetail>,
      string
    >({
      query: (id) => ({
        url: `/warehouse-import-vouchers/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "WarehouseImport", id }],
    }),

    createWarehouseImport: builder.mutation<
      BaseResponse<WarehouseImport>,
      WarehouseImportFormData
    >({
      query: (data) => ({
        url: "/warehouse-import-vouchers",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["WarehouseImport"],
    }),

    updateWarehouseImport: builder.mutation<
      BaseResponse<WarehouseImport>,
      { id: string; data: WarehouseImportFormData }
    >({
      query: ({ id, data }) => ({
        url: `/warehouse-import-vouchers/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "WarehouseImport", id },
        "WarehouseImport",
      ],
    }),

    deleteWarehouseImport: builder.mutation<BaseResponse<void>, string>({
      query: (id) => ({
        url: `/warehouse-import-vouchers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["WarehouseImport"],
    }),

    getWarehouseImportFilters: builder.query<
      BaseResponse<WarehouseImportFilters>,
      void
    >({
      query: () => ({
        url: "/warehouse-import-vouchers/filters",
        method: "GET",
      }),
    }),

    updatePaymentStatus: builder.mutation<
      BaseResponse<WarehouseImport>,
      { id: string; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/warehouse-import-vouchers/${id}/payment-status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "WarehouseImport", id },
        "WarehouseImport",
      ],
    }),

    updateImportStatus: builder.mutation<
      BaseResponse<WarehouseImport>,
      { id: string; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/warehouse-import-vouchers/${id}/import-status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "WarehouseImport", id },
        "WarehouseImport",
      ],
    }),
  }),
});

export const {
  useGetWarehouseImportsQuery,
  useGetWarehouseImportByIdQuery,
  useGetWarehouseImportDetailQuery,
  useCreateWarehouseImportMutation,
  useUpdateWarehouseImportMutation,
  useDeleteWarehouseImportMutation,
  useGetWarehouseImportFiltersQuery,
  useUpdatePaymentStatusMutation,
  useUpdateImportStatusMutation,
} = warehouseImportApi;
