import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import {
  DisplayPromotionDetail,
  GetPromotionsDetailRequest,
  PromotionDetailBody,
} from "@/types/promotion-detail";

export const promotionDetailApi = createApi({
  reducerPath: "promotionDetailApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["PromotionDetail"],
  endpoints: (builder) => ({
    getAllPromotionDetail: builder.query<
      PaginatedResponse<DisplayPromotionDetail>,
      GetPromotionsDetailRequest
    >({
      query: (params) => {
        const {
          pageNum = 1,
          pageSize = 10,
          sortBy,
          sortDirection,
          search,
          id,
        } = params || {};
        const queryParams = new URLSearchParams();
        if (search) queryParams.append("search", search);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortDirection) queryParams.append("sortDirection", sortDirection);
        if (id) {
          queryParams.append("id", id.toString());
        }
        queryParams.append("pageNum", pageNum.toString());
        queryParams.append("pageSize", pageSize.toString());
        return {
          url: `/promotion/detail/?${queryParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: () => [{ type: "PromotionDetail", id: "LIST" }],
    }),
    addPromotionDetail: builder.mutation<
      BaseResponse<DisplayPromotionDetail>,
      { body: PromotionDetailBody }
    >({
      query: ({ body }) => ({
        url: `/promotion/detail`,
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "PromotionDetail", id: "LIST" }],
    }),
    deletePromotionDetail: builder.mutation<BaseResponse<null>, { id: string }>(
      {
        query: ({ id }) => ({
          url: `/promotion/detail/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: () => [{ type: "PromotionDetail", id: "LIST" }],
      }
    ),
  }),
});

export const {
  useGetAllPromotionDetailQuery,
  useAddPromotionDetailMutation,
  useDeletePromotionDetailMutation,
} = promotionDetailApi;
