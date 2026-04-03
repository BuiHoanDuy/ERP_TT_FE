import { createApi } from "@reduxjs/toolkit/query/react";
import {
  Discount,
  CreateDiscountRequest,
  CreateDiscountResponse,
  DiscountsBaseRequest,
  UpdateDiscountRequest,
  UpdateDiscountResponse,
} from "@/types/discount";
import {
  DiscountImportResponse,
  DiscountExportRequest,
} from "@/types/discountExcel";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import { customBaseQueryWithReauth } from "@/lib/api";

export const discountApi = createApi({
  reducerPath: "discountApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Discount"],
  endpoints: (builder) => ({
    getDiscounts: builder.query<
      PaginatedResponse<Discount>,
      DiscountsBaseRequest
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

        if (params.validFrom)
          searchParams.append("validFrom", params.validFrom);
        if (params.validTo) searchParams.append("validTo", params.validTo);
        if (params.discountType)
          searchParams.append("discountType", params.discountType);
        if (params.name) searchParams.append("name", params.name);
        if (params.productName)
          searchParams.append("productName", params.productName);

        return {
          url: `/discounts?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Discount"],
    }),
    createDiscount: builder.mutation<
      BaseResponse<CreateDiscountResponse>,
      CreateDiscountRequest
    >({
      query: (data) => ({
        url: "/discounts",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Discount"],
    }),
    updateDiscount: builder.mutation<
      BaseResponse<UpdateDiscountResponse>,
      UpdateDiscountRequest
    >({
      query: (data) => ({
        url: `/discounts/${data.id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Discount"],
    }),
    deleteDiscount: builder.mutation<BaseResponse<void>, string>({
      query: (id) => ({
        url: `/discounts/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Discount"],
    }),
    changeDiscountStatus: builder.mutation<BaseResponse<void>, string>({
      query: (id) => ({
        url: `/discounts/${id}/status`,
        method: "PATCH",
      }),
      invalidatesTags: ["Discount"],
    }),
    importDiscountData: builder.mutation<DiscountImportResponse, FormData>({
      query: (formData) => {
        return {
          url: "/discounts/import",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Discount"],
    }),
    exportDiscountData: builder.mutation<Blob, DiscountExportRequest>({
      query: (data) => {
        return {
          url: "/discounts/export",
          method: "POST",
          body: data,
          responseHandler: (response: any) => response.blob(),
        };
      },
      invalidatesTags: ["Discount"],
    }),
    getDiscountImportTemplate: builder.mutation<Blob, void>({
      query: () => {
        return {
          url: "/discounts/excel/template",
          method: "GET",
          responseHandler: (response: any) => response.blob(),
        };
      },
    }),
    getProductDiscounts: builder.query<
      BaseResponse<any[]>,
      { productId: string }
    >({
      query: ({ productId }) => ({
        url: `/discounts/product/${productId}`,
        method: "GET",
      }),
      providesTags: (result, error, { productId }) => [
        { type: "Discount", id: `PRODUCT_${productId}` },
      ],
    }),
  }),
});

export const {
  useGetDiscountsQuery,
  useCreateDiscountMutation,
  useUpdateDiscountMutation,
  useDeleteDiscountMutation,
  useChangeDiscountStatusMutation,
  useImportDiscountDataMutation,
  useExportDiscountDataMutation,
  useGetDiscountImportTemplateMutation,
  useGetProductDiscountsQuery,
  useLazyGetProductDiscountsQuery,
} = discountApi;
