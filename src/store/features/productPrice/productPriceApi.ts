import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { PaginatedResponse } from "@/types/response";
import {
  productPrice,
  ProductPriceRequest,
  ProductPriceById,
  CreateProductPriceRequest,
} from "@/types/productPrice";

export const productPriceApi = createApi({
  reducerPath: "productPriceApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["ProductPrice"],
  endpoints: (builder) => ({
    getProductPrices: builder.query<
      PaginatedResponse<productPrice>,
      ProductPriceRequest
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
        if (params.status) searchParams.append("status", params.status);
        if (params.Currency) searchParams.append("Currency", params.Currency);
        if (params.ApplyFor) searchParams.append("ApplyFor", params.ApplyFor);
        if (params.Status) searchParams.append("Status", params.Status);
        if (params.categoryId)
          searchParams.append("categoryId", params.categoryId);
        if (params.startDateFrom)
          searchParams.append("startDateFrom", params.startDateFrom);
        if (params.startDateTo)
          searchParams.append("startDateTo", params.startDateTo);

        return {
          url: `/product-price?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["ProductPrice"],
    }),
    getProductPriceHistory: builder.query<
      PaginatedResponse<ProductPriceById>,
      { productId: string; params: ProductPriceRequest }
    >({
      query: ({ productId, params }) => {
        const searchParams = new URLSearchParams();

        if (params.search) searchParams.append("search", params.search);
        if (params.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params.Currency) searchParams.append("Currency", params.Currency);
        if (params.ApplyFor) searchParams.append("ApplyFor", params.ApplyFor);
        if (params.Status) searchParams.append("Status", params.Status);
        if (params.startDateFrom)
          searchParams.append("startDateFrom", params.startDateFrom);
        if (params.startDateTo)
          searchParams.append("startDateTo", params.startDateTo);
        return {
          url: `/product-price/history/${productId}?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["ProductPrice"],
    }),
    getActiveProductPrices: builder.query<
      PaginatedResponse<ProductPriceById>,
      { productId: string; params: ProductPriceRequest }
    >({
      query: ({ productId, params }) => {
        const searchParams = new URLSearchParams();

        if (params.search) searchParams.append("search", params.search);
        if (params.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params.Currency) searchParams.append("Currency", params.Currency);
        if (params.ApplyFor) searchParams.append("ApplyFor", params.ApplyFor);
        if (params.Status) searchParams.append("Status", params.Status);
        if (params.startDateFrom)
          searchParams.append("startDateFrom", params.startDateFrom);
        if (params.startDateTo)
          searchParams.append("startDateTo", params.startDateTo);

        return {
          url: `/product-price/active/${productId}?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["ProductPrice"],
    }),
    getLatestProductPrice: builder.query<
      {
        succeeded: boolean;
        message: string;
        statusCode: number;
        code: string;
        data: ProductPriceById;
        errors: null;
      },
      { productId: string; applyFor: string }
    >({
      query: ({ productId, applyFor }) => ({
        url: `/product-price/${productId}?applyFor=${applyFor}`,
        method: "GET",
      }),
      providesTags: ["ProductPrice"],
    }),
    createProductPrice: builder.mutation<
      productPrice,
      CreateProductPriceRequest
    >({
      query: (data) => ({
        url: "/product-price",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["ProductPrice"],
    }),
    createProductPriceWithBothPrices: builder.mutation<
      productPrice,
      CreateProductPriceRequest
    >({
      query: (data) => ({
        url: "/product-price/with-both-prices",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["ProductPrice"],
    }),
    exportProductPricesExcel: builder.mutation<
      Blob,
      {
        search?: string;
        Currency?: string;
        status?: string;
        categoryId?: string;
        startDateFrom?: string;
        startDateTo?: string;
        sortBy?: string;
        sortDirection?: string;
        format?: string;
      }
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params.search) qs.append("search", params.search);
        if (params.Currency) qs.append("Currency", params.Currency);
        if (params.status) qs.append("status", params.status);
        if (params.categoryId) qs.append("categoryId", params.categoryId);
        if (params.startDateFrom)
          qs.append("startDateFrom", params.startDateFrom);
        if (params.startDateTo) qs.append("startDateTo", params.startDateTo);
        if (params.sortBy) qs.append("sortBy", params.sortBy);
        if (params.sortDirection)
          qs.append("sortDirection", params.sortDirection);
        if (params.format) qs.append("format", params.format);

        return {
          url: `/product-price/excel/export?${qs.toString()}`,
          method: "GET",
          responseHandler: (response: Response) => response.blob(),
        } as any;
      },
    }),
    exportProductPriceHistoryExcel: builder.mutation<
      Blob,
      {
        productId: string;
        search?: string;
        Currency?: string;
        ApplyFor?: string;
        Status?: string;
        startDateFrom?: string;
        startDateTo?: string;
        sortBy?: string;
        sortDirection?: string;
        format?: string;
      }
    >({
      query: ({ productId, ...params }) => {
        const qs = new URLSearchParams();
        if (params.search) qs.append("search", params.search);
        if (params.Currency) qs.append("Currency", params.Currency);
        if (params.ApplyFor) qs.append("ApplyFor", params.ApplyFor);
        if (params.Status) qs.append("Status", params.Status);
        if (params.startDateFrom)
          qs.append("startDateFrom", params.startDateFrom);
        if (params.startDateTo) qs.append("startDateTo", params.startDateTo);
        if (params.sortBy) qs.append("sortBy", params.sortBy);
        if (params.sortDirection)
          qs.append("sortDirection", params.sortDirection);
        if (params.format) qs.append("format", params.format);

        return {
          url: `/product-price/history/${productId}/excel/export?${qs.toString()}`,
          method: "GET",
          responseHandler: (response: Response) => response.blob(),
        } as any;
      },
    }),
    exportActiveProductPricesExcel: builder.mutation<
      Blob,
      {
        productId: string;
        search?: string;
        Currency?: string;
        ApplyFor?: string;
        startDateFrom?: string;
        startDateTo?: string;
        sortBy?: string;
        sortDirection?: string;
        format?: string;
      }
    >({
      query: ({ productId, ...params }) => {
        const qs = new URLSearchParams();
        if (params.search) qs.append("search", params.search);
        if (params.Currency) qs.append("Currency", params.Currency);
        if (params.ApplyFor) qs.append("ApplyFor", params.ApplyFor);
        if (params.startDateFrom)
          qs.append("startDateFrom", params.startDateFrom);
        if (params.startDateTo) qs.append("startDateTo", params.startDateTo);
        if (params.sortBy) qs.append("sortBy", params.sortBy);
        if (params.sortDirection)
          qs.append("sortDirection", params.sortDirection);
        if (params.format) qs.append("format", params.format);

        return {
          url: `/product-price/active/${productId}/excel/export?${qs.toString()}`,
          method: "GET",
          responseHandler: (response: Response) => response.blob(),
        } as any;
      },
    }),
  }),
});

export const {
  useGetProductPricesQuery,
  useGetProductPriceHistoryQuery,
  useGetActiveProductPricesQuery,
  useGetLatestProductPriceQuery,
  useCreateProductPriceMutation,
  useExportProductPricesExcelMutation,
  useExportProductPriceHistoryExcelMutation,
  useExportActiveProductPricesExcelMutation,
  useLazyGetLatestProductPriceQuery,
  useCreateProductPriceWithBothPricesMutation,
  useLazyGetActiveProductPricesQuery,
} = productPriceApi;
