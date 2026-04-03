import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import {
  Order,
  OrderSearchRequest,
  OrderDetail,
  OrderDisplay,
  GetOrdersRequese,
  SummaryOrders,
} from "@/types/order";
import { BaseResponse, PaginatedResponse } from "@/types/response";

export const orderApi = createApi({
  reducerPath: "orderApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Order"],
  endpoints: (builder) => ({
    getOrdersOfUser: builder.query<
      PaginatedResponse<Order>,
      { customerId: string; params?: OrderSearchRequest }
    >({
      query: ({ customerId, params }) => {
        const searchParams = new URLSearchParams();

        if (params?.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params?.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params?.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params?.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params?.fromDate) searchParams.append("fromDate", params.fromDate);
        if (params?.toDate) searchParams.append("toDate", params.toDate);
        if (params?.search) searchParams.append("search", params.search);
        if (params?.searchBy) searchParams.append("searchBy", params.searchBy);
        if (params?.status) searchParams.append("status", params.status);

        const queryString = searchParams.toString();
        return {
          url: `/orders/${customerId}${queryString ? `?${queryString}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["Order"],
    }),
    getOrderDetail: builder.query<BaseResponse<OrderDetail>, string>({
      query: (orderId) => ({
        url: `orders/order-detail/${orderId}`,
        method: "GET",
      }),
      providesTags: ["Order"],
    }),
    getOrders: builder.query<PaginatedResponse<OrderDisplay>, GetOrdersRequese>(
      {
        query: (params) => {
          const {
            pageNum = 1,
            pageSize = 10,
            sortBy,
            sortDirection,
            search,
            searchBy,
            dateFrom,
            dateTo,
          } = params || {};

          const queryParams = new URLSearchParams();

          if (search) queryParams.append("search", search);
          if (searchBy) queryParams.append("searchBy", searchBy);
          if (sortBy) queryParams.append("sortBy", sortBy);
          if (sortDirection) queryParams.append("sortDirection", sortDirection);
          queryParams.append("pageNum", pageNum.toString());
          queryParams.append("pageSize", pageSize.toString());
          if (dateFrom) queryParams.append("dateFrom", dateFrom);
          if (dateTo) queryParams.append("dateTo", dateTo);

          if (params.status) queryParams.append("status", params.status);
          return {
            url: `/orders?${queryParams.toString()}`,
            method: "GET",
          };
        },
        providesTags: ["Order"],
      }
    ),
    getSummaryOrder: builder.query<BaseResponse<SummaryOrders>, void>({
      query: () => ({
        url: `/orders/summary/current-month`,
        method: "GET",
      }),
      providesTags: ["Order"],
    }),
    createOrder: builder.mutation<BaseResponse<{ id: string }>, any>({
      query: (data) => ({
        url: `/orders`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Order"],
    }),
  }),
});

export const {
  useGetOrdersOfUserQuery,
  useGetOrderDetailQuery,
  useGetOrdersQuery,
  useGetSummaryOrderQuery,
  useCreateOrderMutation,
} = orderApi;
