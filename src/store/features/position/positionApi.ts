import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { FullPosition, GetPositions } from "@/types/position";
import {
  BaseResponse,
  BaseSearchRequest,
  PaginatedResponse,
} from "@/types/response";
import { BasePosition } from "@/types/position";

export const positionApi = createApi({
  reducerPath: "positionApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Position"],
  endpoints: (builder) => ({
    getPositions: builder.query<
      PaginatedResponse<GetPositions>,
      BaseSearchRequest
    >({
      query: (params) => {
        const {
          pageNum = 1,
          pageSize = 10,
          sortBy,
          sortDirection,
          search,
          searchBy,
        } = params || {};

        const queryParams = new URLSearchParams();

        if (search) queryParams.append("search", search);
        if (searchBy) queryParams.append("searchBy", searchBy);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortDirection) queryParams.append("sortDirection", sortDirection);
        queryParams.append("pageNum", pageNum.toString());
        queryParams.append("pageSize", pageSize.toString());
        if (params.status) queryParams.append("status", params.status);

        return {
          url: `/position/?${queryParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: () => [{ type: "Position", id: "LIST" }],
    }),
    getPositionById: builder.query<FullPosition, string>({
      query: (id) => ({
        url: `/position/get-by-id/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => {
        return response.data;
      },
      providesTags: () => [{ type: "Position", id: "LIST" }],
    }),
    getBasePositions: builder.query<BaseResponse<BasePosition[]>, void>({
      query: () => ({
        url: "/position/base",
        method: "GET",
      }),
      providesTags: () => [{ type: "Position", id: "LIST" }],
    }),
    addPosition: builder.mutation<void, { body: FullPosition }>({
      query: ({ body }) => ({
        url: `/position/add`,
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Position", id: "LIST" }],
    }),
    updatePosition: builder.mutation<void, { id: string; body: FullPosition }>({
      query: ({ id, body }) => ({
        url: `/position/update/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [{ type: "Position", id: "LIST" }],
    }),

    deletePosition: builder.mutation<
      BaseResponse<null>,
      { positionId: string }
    >({
      query: ({ positionId }) => ({
        url: `/position/${positionId}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Position", id: "LIST" }],
    }),
  }),
});

export const {
  useGetBasePositionsQuery,
  useGetPositionsQuery,
  useGetPositionByIdQuery,
  useAddPositionMutation,
  useUpdatePositionMutation,
  useDeletePositionMutation,
} = positionApi;
