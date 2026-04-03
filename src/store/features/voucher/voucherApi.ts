import { createApi } from "@reduxjs/toolkit/query/react";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import { customBaseQueryWithReauth } from "@/lib/api";
import {
  CreateVoucherBody,
  GetVoucherHistoryRequest,
  GetVouchersRequest,
  UpdateVoucherBody,
  Voucher,
  VoucherHistory,
} from "@/types/voucher";
import { GetApplicableVouchersRequest } from "@/app/(pos)/types/voucher";

export const voucherApi = createApi({
  reducerPath: "voucherApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Voucher"],
  endpoints: (builder) => ({
    getVoucherHistory: builder.query<
      PaginatedResponse<VoucherHistory>,
      GetVoucherHistoryRequest
    >({
      query: ({ id, pageNum, pageSize, search, searchBy }) => {
        const searchParams = new URLSearchParams();

        if (search) searchParams.append("search", search);
        if (searchBy) searchParams.append("searchBy", searchBy);
        if (pageNum) searchParams.append("pageNum", String(pageNum));
        if (pageSize) searchParams.append("pageSize", String(pageSize));

        return {
          url: `/voucher/${id}/history?${searchParams.toString()}`,
          method: "GET",
        };
      },
    }),
    getVoucherDetail: builder.query<BaseResponse<Voucher>, string>({
      query: (id) => ({
        url: `/voucher/${id}`,
        method: "GET",
      }),
    }),
    getVouchers: builder.query<PaginatedResponse<Voucher>, GetVouchersRequest>({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params.search) searchParams.append("search", params.search);
        if (params.searchBy) searchParams.append("searchBy", params.searchBy);
        if (params.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params.status) searchParams.append("status", params.status);
        if (params.validFrom)
          searchParams.append("validFrom", params.validFrom);
        if (params.validTo) searchParams.append("validTo", params.validTo);
        return {
          url: `/voucher/?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: () => [{ type: "Voucher", id: "LIST" }],
    }),
    addVoucher: builder.mutation<
      BaseResponse<Voucher>,
      { body: CreateVoucherBody }
    >({
      query: ({ body }) => ({
        url: `/voucher`,
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Voucher", id: "LIST" }],
    }),
    updateVoucher: builder.mutation<
      BaseResponse<Voucher>,
      { id: string; body: UpdateVoucherBody }
    >({
      query: ({ id, body }) => ({
        url: `/voucher/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [{ type: "Voucher", id: "LIST" }],
    }),
    deleteVoucher: builder.mutation<BaseResponse<null>, { id: string }>({
      query: ({ id }) => ({
        url: `/voucher/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Voucher", id: "LIST" }],
    }),
    updateStatus: builder.mutation<
      BaseResponse<null>,
      { id: string; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/voucher/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: () => [{ type: "Voucher", id: "LIST" }],
    }),
    getApplicableVouchers: builder.mutation<
      { data: Voucher[] },
      GetApplicableVouchersRequest
    >({
      query: (body) => ({
        url: `/voucher/applicable`,
        method: "POST",
        body,
      }),
      transformResponse: (response: any) => ({ data: response?.data ?? [] }),
      invalidatesTags: ["Voucher"],
    }),
  }),
});

export const {
  useGetVoucherHistoryQuery,
  useGetVoucherDetailQuery,
  useGetVouchersQuery,
  useAddVoucherMutation,
  useUpdateVoucherMutation,
  useDeleteVoucherMutation,
  useUpdateStatusMutation,
  useGetApplicableVouchersMutation,
} = voucherApi;
