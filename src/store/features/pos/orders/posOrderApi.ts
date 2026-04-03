import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { CheckoutRequest, CheckoutResponse } from "@/types/pos/orders/ordes";

export const posOrderApi = createApi({
  reducerPath: "posOrderApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["PosOrder"],
  endpoints: (builder) => ({
    checkout: builder.mutation<CheckoutResponse, CheckoutRequest>({
      query: (body) => ({
        url: "/pos-order/checkout",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PosOrder"],
    }),
  }),
});

export const { useCheckoutMutation } = posOrderApi;
