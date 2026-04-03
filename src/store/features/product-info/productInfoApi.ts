import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import type { BaseResponse } from "@/types/response";
import { ProductInfoRequest, ProductInfoResponse } from "@/types/product-info";

export const productInfoApi = createApi({
  reducerPath: "productInfoApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["ProductInfo"],
  endpoints: (builder) => ({
    getProductInfoByProductId: builder.query<
      BaseResponse<ProductInfoResponse>,
      string
    >({
      query: (productId) => ({
        url: `/product-info/${productId}`,
        method: "GET",
      }),
      providesTags: (_res, _err, productId) => [
        { type: "ProductInfo", id: productId },
        { type: "ProductInfo", id: "DETAIL" },
      ],
    }),

    upsertProductInfo: builder.mutation<
      BaseResponse<ProductInfoResponse>,
      {
        productInfo: ProductInfoRequest;
      }
    >({
      query: (body) => ({
        url: "/product-info",
        method: "POST",
        body: body.productInfo,
      }),
      invalidatesTags: [{ type: "ProductInfo", id: "DETAIL" }],
    }),
  }),
});

export const {
  useGetProductInfoByProductIdQuery,
  useUpsertProductInfoMutation,
} = productInfoApi;
