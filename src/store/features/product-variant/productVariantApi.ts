import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import type { BaseResponse, PaginatedResponse } from "@/types/response";
import type {
  ProductVariantItem,
  CreateProductVariantRequest,
  UpdateProductVariantRequest,
  ListProductVariantsRequest,
} from "@/types/product-variant";

export const productVariantApi = createApi({
  reducerPath: "productVariantApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["ProductVariant"],
  endpoints: (builder) => ({
    getProductVariants: builder.query<
      PaginatedResponse<ProductVariantItem>,
      ListProductVariantsRequest
    >({
      query: (params) => {
        const p = params || ({} as ListProductVariantsRequest);
        const qs = new URLSearchParams();
        if (p.pageNum) qs.append("pageNum", String(p.pageNum));
        if (p.pageSize) qs.append("pageSize", String(p.pageSize));
        if (p.search) qs.append("search", p.search);
        if (p.searchBy) qs.append("searchBy", p.searchBy);
        if (p.sortBy) qs.append("sortBy", p.sortBy);
        if (p.sortDirection) qs.append("sortDirection", p.sortDirection);
        if (p.productId) qs.append("productId", p.productId);
        if (p.status) qs.append("status", p.status);
        return { url: `/product-variants?${qs.toString()}`, method: "GET" };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((v) => ({
                type: "ProductVariant" as const,
                id: (v as any).id,
              })),
              { type: "ProductVariant" as const, id: "LIST" },
            ]
          : [{ type: "ProductVariant" as const, id: "LIST" }],
    }),

    getProductVariantsByProductId: builder.query<
      PaginatedResponse<ProductVariantItem>,
      { productId: string } & Omit<ListProductVariantsRequest, "productId">
    >({
      query: (params) => {
        const qs = new URLSearchParams();
        if (params.pageNum) qs.append("pageNum", String(params.pageNum));
        if (params.pageSize) qs.append("pageSize", String(params.pageSize));
        if (params.search) qs.append("search", params.search);
        if (params.searchBy) qs.append("searchBy", params.searchBy);
        if (params.sortBy) qs.append("sortBy", params.sortBy);
        if (params.sortDirection)
          qs.append("sortDirection", params.sortDirection);
        if (params.status) qs.append("status", params.status);
        return {
          url: `/product-variants/by-product/${params.productId}?${qs.toString()}`,
          method: "GET",
        };
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((v) => ({
                type: "ProductVariant" as const,
                id: (v as any).id,
              })),
              { type: "ProductVariant" as const, id: "LIST" },
            ]
          : [{ type: "ProductVariant" as const, id: "LIST" }],
    }),

    getProductVariantById: builder.query<
      BaseResponse<ProductVariantItem>,
      string
    >({
      query: (id) => ({ url: `/product-variants/${id}`, method: "GET" }),
      providesTags: (_res, _err, id) => [{ type: "ProductVariant", id }],
    }),

    createProductVariant: builder.mutation<
      BaseResponse<ProductVariantItem>,
      CreateProductVariantRequest
    >({
      query: (body) => ({ url: "/product-variants", method: "POST", body }),
      invalidatesTags: [{ type: "ProductVariant", id: "LIST" }],
    }),

    updateProductVariant: builder.mutation<
      BaseResponse<ProductVariantItem>,
      { id: string; body: UpdateProductVariantRequest }
    >({
      query: ({ id, body }) => ({
        url: `/product-variants/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_res, _err, arg) => [
        { type: "ProductVariant", id: arg.id },
        { type: "ProductVariant", id: "LIST" },
      ],
    }),

    deleteProductVariant: builder.mutation<BaseResponse<null>, string>({
      query: (id) => ({ url: `/product-variants/${id}`, method: "DELETE" }),
      invalidatesTags: (_res, _err, id) => [
        { type: "ProductVariant", id },
        { type: "ProductVariant", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetProductVariantsQuery,
  useGetProductVariantsByProductIdQuery,
  useGetProductVariantByIdQuery,
  useCreateProductVariantMutation,
  useUpdateProductVariantMutation,
  useDeleteProductVariantMutation,
} = productVariantApi;
