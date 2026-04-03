import { createApi } from "@reduxjs/toolkit/query/react";
import { BaseResponse } from "@/types/response";
import { User } from "@/types/user";
import { customBaseQueryWithReauth } from "@/lib/api";

export const userProfileApi = createApi({
  reducerPath: "userProfileApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["UserProfile"],
  endpoints: (builder) => ({
    getUserProfile: builder.query<User, void>({
      query: () => ({ url: "/user-profile/profile", method: "GET" }),
      transformResponse: (response: BaseResponse<User>) => {
        if (!response.data) {
          throw new Error("Không có dữ liệu hồ sơ người dùng được trả về");
        }
        return response.data;
      },
      providesTags: ["UserProfile"],
    }),
    updateUserProfile: builder.mutation<
      User,
      Partial<{ phone: string; displayName: string }>
    >({
      query: (data) => ({
        url: "/user-profile/profile",
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: BaseResponse<User>) => {
        if (!response.data) {
          throw new Error("Không có dữ liệu người dùng cập nhật được trả về");
        }
        return response.data;
      },
      invalidatesTags: ["UserProfile"],
    }),
    uploadAvatar: builder.mutation<string, FormData>({
      query: (formData) => ({
        url: "/user-profile/upload-avatar",
        method: "POST",
        body: formData,
      }),
      transformResponse: (response: BaseResponse<string>) => {
        if (!response.data) {
          throw new Error("Không có URL ảnh đại diện được trả về");
        }
        return response.data;
      },
      invalidatesTags: ["UserProfile"],
    }),
    getAvatar: builder.query<string, void>({
      query: () => ({ url: "/user-profile/get-avatar", method: "GET" }),
      transformResponse: (response: BaseResponse<string>) => {
        if (!response.data) {
          throw new Error("Không có URL ảnh đại diện được trả về");
        }
        return response.data;
      },
      providesTags: ["UserProfile"],
    }),
  }),
});

export const {
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
  useUploadAvatarMutation,
  useGetAvatarQuery,
} = userProfileApi;
