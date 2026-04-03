import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import {
  CreatePromotionBody,
  GetPromotionsRequest,
  Promotion,
  UpdatePromotionBody,
} from "@/types/promotion";

export const promotionApi = createApi({
  reducerPath: "promotionApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Promotion"],
  endpoints: (builder) => ({
    getAllPromotions: builder.query<
      PaginatedResponse<Promotion>,
      GetPromotionsRequest
    >({
      query: (params) => {
        const {
          pageNum = 1,
          pageSize = 10,
          sortBy,
          sortDirection,
          search,
        } = params || {};

        const queryParams = new URLSearchParams();

        if (search) queryParams.append("search", search);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortDirection) queryParams.append("sortDirection", sortDirection);
        queryParams.append("pageNum", pageNum.toString());
        queryParams.append("pageSize", pageSize.toString());
        if (params.status) queryParams.append("status", params.status);
        if (params.promotionType) {
          queryParams.append("promotionType", params.promotionType);
        }
        if (params.saleChannel) {
          queryParams.append("saleChannel", params.saleChannel);
        }
        if (params.applyDate) {
          queryParams.append("applyDate", params.applyDate);
        }

        return {
          url: `/promotion/?${queryParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: () => [{ type: "Promotion", id: "LIST" }],
    }),
    addPromotion: builder.mutation<
      BaseResponse<Promotion>,
      { body: CreatePromotionBody }
    >({
      query: ({ body }) => ({
        url: `/promotion`,
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Promotion", id: "LIST" }],
    }),
    updatePromotion: builder.mutation<
      BaseResponse<Promotion>,
      { id: string; body: UpdatePromotionBody }
    >({
      query: ({ id, body }) => ({
        url: `/promotion/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [{ type: "Promotion", id: "LIST" }],
    }),
    deletePromotion: builder.mutation<BaseResponse<null>, { id: string }>({
      query: ({ id }) => ({
        url: `/promotion/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Promotion", id: "LIST" }],
    }),
    updateStatus: builder.mutation<
      BaseResponse<null>,
      { id: string; status: string }
    >({
      query: ({ id, status }) => ({
        url: `/promotion/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: () => [{ type: "Promotion", id: "LIST" }],
    }),
    getProductPromotions: builder.query<
      BaseResponse<any[]>,
      { productId: string }
    >({
      query: ({ productId }) => ({
        url: `/promotion/product/${productId}`,
        method: "GET",
      }),
      providesTags: (result, error, { productId }) => [
        { type: "Promotion", id: `PRODUCT_${productId}` },
      ],
    }),
  }),
});

export const {
  useGetAllPromotionsQuery,
  useAddPromotionMutation,
  useUpdatePromotionMutation,
  useDeletePromotionMutation,
  useUpdateStatusMutation,
  useGetProductPromotionsQuery,
  useLazyGetProductPromotionsQuery,
} = promotionApi;
