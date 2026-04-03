import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { BaseResponse } from "@/types/response";
import {
  CashDropResponseData,
  LastClosedAmount,
  CashDropLatestRequest,
} from "@/types/pos/orders/pos-sessions";

export const posSessionApi = createApi({
  reducerPath: "posSessionApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["PosSession"],
  endpoints: (builder) => ({
    getLastClosedAmount: builder.query<
      BaseResponse<LastClosedAmount>,
      { posId: string }
    >({
      query: ({ posId }) => ({
        url: "/pos-session/last-closed-amount",
        method: "GET",
        params: { posId },
      }),
      providesTags: ["PosSession"],
    }),

    cashDropLatest: builder.mutation<
      BaseResponse<CashDropResponseData>,
      CashDropLatestRequest
    >({
      query: (body) => ({
        url: "/pos-session/cash-drop-latest",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PosSession"],
    }),
  }),
});

export const { useGetLastClosedAmountQuery, useCashDropLatestMutation } =
  posSessionApi;
