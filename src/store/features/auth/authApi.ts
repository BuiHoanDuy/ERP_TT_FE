import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { BaseResponse } from "@/types/response";
import { User } from "@/types/user";
import { userProfileApi } from "../userProfile/userProfileApi";
import { safeLocalStorage } from "@/utils/localStorage";

export interface MeEmployee {
  id: string;
  fullName: string;
}
export interface MeResponse {
  user: User;
  employee?: MeEmployee;
}

interface SignInCredentials {
  email?: string;
  userName?: string;
  password: string;
}

interface RegisterCredentials {
  username: string;
  password: string;
  fullName: string;
}

export interface RequestOtpInput {
  email: string;
}
export interface RequestOtpOutput {
  activationToken: string;
  expiresIn: number;
}

export interface VerifyOtpInput {
  token: string;
  code: string;
}
export interface VerifyOtpOutput {
  email: string;
  resetToken: string;
}
export interface ResetPasswordInput {
  resetToken: string;
  newPassword: string;
}

export interface SetFirstPasswordInput {
  token: string;
  password: string;
}

export const authApi = createApi({
  baseQuery: customBaseQueryWithReauth,
  reducerPath: "authApi",
  tagTypes: ["Auth", "UserProfile"],
  endpoints: (builder) => ({
    me: builder.query<MeResponse | null, void>({
      query: () => ({
        url: "/auth/me",
        method: "GET",
        credentials: "include",
      }),
      transformResponse: (response: BaseResponse<MeResponse>) => {
        if (response.succeeded && response.data) {
          return response.data;
        }
        return null;
      },
      keepUnusedDataFor: 300,
      providesTags: ["Auth"],
    }),
    signIn: builder.mutation<BaseResponse<User>, SignInCredentials>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
        credentials: "include",
      }),
      invalidatesTags: ["Auth", { type: "UserProfile" }],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          // Kích hoạt refetch profile
          dispatch(userProfileApi.util.invalidateTags(["UserProfile"]));
        } catch (error) {
          console.error("Lỗi khi đăng nhập:", error);
        }
      },
    }),
    register: builder.mutation<User, RegisterCredentials>({
      query: (credentials) => ({
        url: "/auth/register",
        method: "POST",
        body: credentials,
      }),
    }),
    signOut: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
        credentials: "include",
      }),
      invalidatesTags: ["Auth", { type: "UserProfile" }],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          // Xóa token nếu có
          safeLocalStorage.removeItem("token");
          // Reset cache của authApi và invalidate UserProfile
          dispatch(authApi.util.resetApiState());
          dispatch(userProfileApi.util.invalidateTags(["UserProfile"]));
        } catch (error) {
          console.error("Lỗi khi đăng xuất:", error);
        }
      },
    }),
    activate: builder.mutation<BaseResponse<void>, string>({
      query: (token) => ({
        url: "/auth/activate",
        method: "POST",
        body: { token },
        validateStatus: () => true,
      }),
    }),

    resendActivate: builder.mutation<BaseResponse<void>, { email: string }>({
      query: (body) => ({
        url: "/auth/resend-activate",
        method: "POST",
        body,
      }),
    }),

    //Passwword Recovery
    requestOtp: builder.mutation<
      BaseResponse<RequestOtpOutput>,
      RequestOtpInput
    >({
      query: ({ email }) => ({
        url: "/auth/request-otp",
        method: "POST",
        body: { email },
      }),
    }),

    verifyOtp: builder.mutation<BaseResponse<VerifyOtpOutput>, VerifyOtpInput>({
      query: ({ token, code }) => ({
        url: "/auth/verify-otp",
        method: "POST",
        body: {
          activation_token: token,
          activation_code: code,
        },
      }),
    }),

    resetPassword: builder.mutation<BaseResponse<null>, ResetPasswordInput>({
      query: ({ resetToken, newPassword }) => ({
        url: "/auth/reset-password",
        method: "POST",
        body: {
          resetToken: resetToken,
          newPassword,
        },
      }),
    }),

    setFirstPassword: builder.mutation<
      BaseResponse<null>,
      SetFirstPasswordInput
    >({
      query: ({ token, password }) => ({
        url: "/auth/set-password",
        method: "POST",
        body: {
          token,
          password,
        },
      }),
    }),
    autoLogin: builder.mutation<
      BaseResponse<{ accessToken: string; user: User }>,
      void
    >({
      query: () => ({
        url: "/auth/auto-login",
        method: "POST",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useMeQuery,
  useSignInMutation,
  useSignOutMutation,
  useActivateMutation,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useResetPasswordMutation,
  useResendActivateMutation,
  useSetFirstPasswordMutation,
  useAutoLoginMutation,
} = authApi;
