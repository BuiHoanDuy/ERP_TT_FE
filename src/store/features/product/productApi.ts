import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import {
  BaseResponse,
  BaseSearchRequest,
  PaginatedResponse,
} from "@/types/response";
import {
  ProductEntity,
  ProductForSelect,
  ProductSearchParams,
  ProductFormData,
} from "@/types/product";

export const productApi = createApi({
  reducerPath: "productApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Product"],
  endpoints: (builder) => ({
    getProductsForSelect: builder.query<
      BaseResponse<ProductForSelect[]>,
      BaseSearchRequest
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params.search) searchParams.append("search", params.search);

        return {
          url: `/products/for-select?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Product"],
    }),
    getProducts: builder.query<
      PaginatedResponse<ProductEntity>,
      ProductSearchParams
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        qs.append("pageNum", String(params.pageNum));
        qs.append("pageSize", String(params.pageSize));
        if (params.search) qs.append("search", params.search);
        if (params.productType) {
          if (Array.isArray(params.productType)) {
            params.productType.forEach((type) =>
              qs.append("productType", type)
            );
          } else {
            qs.append("productType", params.productType);
          }
        }
        if (params.categoryId) qs.append("categoryId", params.categoryId);
        if (params.status) {
          if (Array.isArray(params.status)) {
            params.status.forEach((status) => qs.append("status", status));
          } else {
            qs.append("status", params.status);
          }
        }
        if (params.startDate) qs.append("startDate", params.startDate);
        if (params.endDate) qs.append("endDate", params.endDate);
        if (params.sortBy) qs.append("sortBy", params.sortBy);
        if (params.sortDirection)
          qs.append("sortDirection", params.sortDirection);
        return { url: `/products?${qs.toString()}`, method: "GET" };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((p) => ({
                type: "Product" as const,
                id: p.id,
              })),
              { type: "Product" as const, id: "LIST" },
            ]
          : [{ type: "Product" as const, id: "LIST" }],
    }),

    getProductsWithUnitPrice: builder.query<
      PaginatedResponse<ProductEntity>,
      {
        pageNum: number;
        pageSize: number;
        search?: string;
        productType?: string | string[];
        applyFor?: string;
      }
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        qs.append("pageNum", String(params.pageNum));
        qs.append("pageSize", String(params.pageSize));
        if (params.search) qs.append("search", params.search);
        if (params.productType) {
          if (Array.isArray(params.productType)) {
            params.productType.forEach((type) =>
              qs.append("productType", type)
            );
          } else {
            qs.append("productType", params.productType);
          }
        }
        if (params.applyFor) qs.append("applyFor", params.applyFor);
        return {
          url: `/products/with-unit-price?${qs.toString()}`,
          method: "GET",
        };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((p) => ({
                type: "Product" as const,
                id: p.id,
              })),
              { type: "Product" as const, id: "LIST" },
            ]
          : [{ type: "Product" as const, id: "LIST" }],
    }),

    getProductById: builder.query<BaseResponse<ProductEntity>, string>({
      query: (id) => ({ url: `/products/${id}`, method: "GET" }),
      providesTags: (_res, _err, id) => [{ type: "Product", id }],
    }),

    createProduct: builder.mutation<
      BaseResponse<ProductEntity>,
      ProductFormData
    >({
      query: (formData) => ({
        url: "/products",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "Product", id: "LIST" }],
    }),

    updateProduct: builder.mutation<
      BaseResponse<ProductEntity>,
      { id: string; data: ProductFormData }
    >({
      query: ({ id, data }) => ({
        url: `/products/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_res, _err, arg) => [
        { type: "Product", id: arg.id },
        { type: "Product", id: "LIST" },
      ],
    }),

    deleteProduct: builder.mutation<BaseResponse<null>, string>({
      query: (id) => ({ url: `/products/${id}`, method: "DELETE" }),
      invalidatesTags: (_res, _err, id) => [
        { type: "Product", id },
        { type: "Product", id: "LIST" },
      ],
    }),

    // Export products to Excel
    exportProductsExcel: builder.mutation<
      Blob,
      {
        pageNum?: number;
        pageSize?: number;
        search?: string;
        productType?: string;
        categoryId?: string;
        status?: string;
        startDate?: string;
        endDate?: string;
        sortBy?: string;
        sortDirection?: string;
      }
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params.pageNum) qs.append("pageNum", String(params.pageNum));
        if (params.pageSize) qs.append("pageSize", String(params.pageSize));
        if (params.search) qs.append("search", params.search);
        if (params.productType) qs.append("productType", params.productType);
        if (params.categoryId) qs.append("categoryId", params.categoryId);
        if (params.status) qs.append("status", params.status);
        if (params.startDate) qs.append("startDate", params.startDate);
        if (params.endDate) qs.append("endDate", params.endDate);
        if (params.sortBy) qs.append("sortBy", params.sortBy);
        if (params.sortDirection)
          qs.append("sortDirection", params.sortDirection);
        return {
          url: `/products/excel/export?${qs.toString()}`,
          method: "GET",
          // Fetch as blob
          responseHandler: (response: Response) => response.blob(),
        } as any;
      },
    }),

    // Import products from Excel
    importProductsExcel: builder.mutation<BaseResponse<unknown>, FormData>({
      query: (formData) => ({
        url: "/products/excel/import",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "Product", id: "LIST" }],
    }),

    // Download Excel import template
    getProductsImportTemplate: builder.mutation<Blob, void>({
      query: () =>
        ({
          url: "/products/excel/template",
          method: "GET",
          responseHandler: (response: Response) => response.blob(),
        }) as any,
    }),
  }),
});

export const {
  useGetProductsForSelectQuery,
  useGetProductsQuery,
  useGetProductsWithUnitPriceQuery,
  useGetProductByIdQuery,
  useLazyGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useExportProductsExcelMutation,
  useImportProductsExcelMutation,
  useGetProductsImportTemplateMutation,
  useLazyGetProductsQuery,
} = productApi;
