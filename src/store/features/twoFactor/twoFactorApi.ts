import { createApi } from "@reduxjs/toolkit/query/react";
import {
  TwoFAStatusResponse,
  AddMethodResponse,
  AddMethodRequest,
  VerifyResponse,
  VerifyRequest,
  Disable2FAResponse,
  SendOtpByEmployeeCodeRequest,
  SendOtpByEmployeeCodeResponse,
  VerifyOtpByEmployeeCodeRequest,
  VerifyOtpByEmployeeCodeResponse,
} from "@/types/two-factor";
import { customBaseQueryWithReauth } from "@/lib/api";

export const twoFactorApi = createApi({
  reducerPath: "twoFactorApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["TwoFactor"],
  endpoints: (builder) => ({
    get2FAStatus: builder.query<TwoFAStatusResponse, void>({
      query: () => ({ url: "/2fa/status", method: "GET" }),
      providesTags: ["TwoFactor"],
    }),
    add2FAMethod: builder.mutation<AddMethodResponse, AddMethodRequest>({
      query: (body) => ({
        url: "/2fa/add-method",
        method: "POST",
        body,
      }),
      invalidatesTags: ["TwoFactor"],
    }),
    verify2FA: builder.mutation<VerifyResponse, VerifyRequest>({
      query: (body) => ({
        url: "/2fa/verify",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["TwoFactor"],
      transformErrorResponse: (response) => {
        return response.data;
      },
    }),
    disable2FA: builder.mutation<Disable2FAResponse, void>({
      query: () => ({
        url: "/2fa/disable",
        method: "PUT",
      }),
      invalidatesTags: ["TwoFactor"],
    }),
    sendOtp: builder.mutation<
      any,
      { method: string; value: string; userId?: string }
    >({
      query: (body) => ({
        url: "/2fa/send-otp",
        method: "POST",
        body,
      }),
    }),
    sendOtpRemoveMethod: builder.mutation<any, { method: string }>({
      query: (body) => ({
        url: "/2fa/send-otp-remove-method",
        method: "POST",
        body,
      }),
    }),
    sendOtpByEmployeeCode: builder.mutation<
      SendOtpByEmployeeCodeResponse,
      SendOtpByEmployeeCodeRequest
    >({
      query: (body) => ({
        url: "/2fa/send-otp-by-employee-code",
        method: "POST",
        body,
      }),
    }),
    verifyOtpByEmployeeCode: builder.mutation<
      VerifyOtpByEmployeeCodeResponse,
      VerifyOtpByEmployeeCodeRequest
    >({
      query: (body) => ({
        url: "/2fa/verify-otp-by-employee-code",
        method: "POST",
        body,
      }),
    }),
    verifyLogin: builder.mutation<VerifyResponse, VerifyRequest>({
      query: (body) => ({
        url: "/2fa/verify-login",
        method: "POST",
        body,
      }),
    }),
    remove2FAMethod: builder.mutation<
      any,
      {
        method: string;
        provider?: string;
        code?: string;
        token?: string;
      }
    >({
      query: (body) => ({
        url: "/2fa/remove-method",
        method: "DELETE",
        body,
      }),
      invalidatesTags: ["TwoFactor"],
    }),
  }),
});

export const {
  useGet2FAStatusQuery,
  useAdd2FAMethodMutation,
  useVerify2FAMutation,
  useDisable2FAMutation,
  useVerifyLoginMutation,
  useSendOtpMutation,
  useSendOtpRemoveMethodMutation,
  useRemove2FAMethodMutation,
  useVerifyOtpByEmployeeCodeMutation,
  useSendOtpByEmployeeCodeMutation,
} = twoFactorApi;
