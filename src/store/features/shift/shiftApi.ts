import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { BaseResponse } from "@/types/response";
import {
  CashCountInfo,
  LatestPreviousSessionResponse,
  CurrentSessionResponse,
  CheckActiveSessionResponse,
  StartSessionRequest,
  StartNewSessionRequest,
  EndSessionRequest,
  StartSessionResponse,
  StartNewSessionResponse,
  EndSessionResponse,
} from "@/types/shift";

export const shiftApi = createApi({
  reducerPath: "shiftApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Shift", "Session"],
  endpoints: (builder) => ({
    getLatestPreviousSession: builder.query<
      LatestPreviousSessionResponse,
      { posId: string }
    >({
      query: ({ posId }) => {
        const searchParams = new URLSearchParams();
        searchParams.append("posId", posId);
        return {
          url: `/shift/latest-previous?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: ["Shift"],
    }),
    getCurrentActiveSession: builder.query<
      CurrentSessionResponse,
      { posId: string }
    >({
      query: ({ posId }) => {
        const searchParams = new URLSearchParams();
        searchParams.append("posId", posId);
        return {
          url: `/shift/current?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: ["Session"],
    }),
    checkActiveSession: builder.query<
      CheckActiveSessionResponse,
      { posId: string }
    >({
      query: ({ posId }) => {
        const searchParams = new URLSearchParams();
        searchParams.append("posId", posId);
        return {
          url: `/shift/check-active?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: ["Session"],
    }),
    startSession: builder.mutation<StartSessionResponse, StartSessionRequest>({
      query: (data) => ({
        url: "/shift/start",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: any) => response,
      invalidatesTags: ["Shift", "Session"],
    }),
    endSession: builder.mutation<EndSessionResponse, EndSessionRequest>({
      query: (data) => ({
        url: "/shift/end",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: any) => response,
      invalidatesTags: ["Shift", "Session"],
    }),
    getCurrentEmployee: builder.query<
      BaseResponse<{
        employeeId: string;
        employeeCode: string;
        fullName: string;
        firstName: string;
        lastName: string;
      }>,
      void
    >({
      query: () => ({
        url: "/shift/current-employee",
        method: "GET",
      }),
      transformResponse: (response: any) => response,
      providesTags: ["Session"],
    }),
    startNewSession: builder.mutation<
      StartNewSessionResponse,
      StartNewSessionRequest
    >({
      query: (data) => ({
        url: "/shift/start-new",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: any) => response,
      invalidatesTags: ["Shift", "Session"],
    }),
    saveSessionCashCounts: builder.mutation<
      BaseResponse<{
        cashCounts: CashCountInfo[];
        totalAmount: number;
      }>,
      {
        sessionId: string;
        cashCounts: {
          denomination: string;
          count: number;
          totalAmount: number;
          note?: string;
        }[];
      }
    >({
      query: (data) => ({
        url: "/shift/cash-counts",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: any) => response,
      invalidatesTags: ["Shift", "Session"],
    }),
    getSessionSalesData: builder.query<
      BaseResponse<{
        totalCash: number;
        totalCard: number;
        totalQR: number;
        totalOther: number;
        totalSales: number;
      }>,
      { sessionId: string }
    >({
      query: ({ sessionId }) => {
        const searchParams = new URLSearchParams();
        searchParams.append("sessionId", sessionId);
        return {
          url: `/shift/sales-data?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: ["Session"],
    }),
    registerPos: builder.mutation<
      { posId: string; deviceName: string },
      { deviceName: string }
    >({
      query: (body) => ({ url: "/shift/register-pos", method: "POST", body }),
    }),
  }),
});

export const {
  useGetLatestPreviousSessionQuery,
  useGetCurrentActiveSessionQuery,
  useCheckActiveSessionQuery,
  useStartSessionMutation,
  useStartNewSessionMutation,
  useEndSessionMutation,
  useGetCurrentEmployeeQuery,
  useSaveSessionCashCountsMutation,
  useGetSessionSalesDataQuery,
  useRegisterPosMutation,
} = shiftApi;
