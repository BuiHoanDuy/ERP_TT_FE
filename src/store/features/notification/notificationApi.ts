import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import {
  Notification,
  ConfigureNotificationSettingRequest,
  GetNotificationSettingRequest,
  ConfigureEmailSettingsRequest,
  NotificationSettingResponse,
  GetNotificationSettingResponse,
  EmailConfigResponse,
  NotificationTemplate,
  NotificationTemplateRequest,
  NotificationTemplateLanguageRequest,
  UpdateNotificationTemplateLanguageRequest,
  NotificationTemplateLanguageResponse,
  UpdateNotificationTemplateLanguageResponse,
  DeleteNotificationTemplateResponse,
} from "@/types/notification";
import { BaseSearchRequest, PaginatedResponse } from "@/types/response";

export const notificationApi = createApi({
  reducerPath: "notificationApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Notification"],
  endpoints: (builder) => ({
    getNotifications: builder.query<
      PaginatedResponse<Notification>,
      BaseSearchRequest
    >({
      query: (params) => ({
        url: "/notification",
        method: "GET",
        params,
      }),
      providesTags: ["Notification"],
    }),

    updateNotificationSetting: builder.mutation<
      NotificationSettingResponse,
      ConfigureNotificationSettingRequest
    >({
      query: (body) => ({
        url: "/notification/setting",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Notification"],
    }),

    getNotificationSetting: builder.query<
      GetNotificationSettingResponse,
      GetNotificationSettingRequest
    >({
      query: (body) => ({
        url: "/notification/setting/get",
        method: "POST",
        body,
      }),
      providesTags: (result, error, arg) => [
        { type: "Notification", id: arg.notificationType },
      ],
    }),

    configureEmailSettings: builder.mutation<
      EmailConfigResponse,
      ConfigureEmailSettingsRequest
    >({
      query: (body) => ({
        url: "/notification/email/configure",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Notification"],
    }),

    getEmailSettings: builder.query<EmailConfigResponse, void>({
      query: () => ({
        url: "/notification/email/settings",
        method: "GET",
      }),
      providesTags: ["Notification"],
    }),

    getAllNotficationTemplate: builder.query<
      PaginatedResponse<NotificationTemplate>,
      NotificationTemplateRequest
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.search) searchParams.append("search", params.search);
        if (params.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params.status) searchParams.append("status", params.status);
        if (params.type) searchParams.append("Type", params.type);
        if (params.noticategory)
          searchParams.append("NotiCategory", params.noticategory);
        if (params.language) searchParams.append("Language", params.language);

        return {
          url: `/notification/template?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => {
        return response;
      },
      providesTags: ["Notification"],
    }),

    createNotificationTemplateLanguage: builder.mutation<
      NotificationTemplateLanguageResponse,
      NotificationTemplateLanguageRequest
    >({
      query: (body) => ({
        url: "/notification/template/language",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Notification"],
    }),

    updateNotificationTemplateLanguage: builder.mutation<
      UpdateNotificationTemplateLanguageResponse,
      { id: string; data: UpdateNotificationTemplateLanguageRequest }
    >({
      query: ({ id, data }) => ({
        url: `/notification/template/language/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Notification"],
    }),

    deleteNotificationTemplate: builder.mutation<
      DeleteNotificationTemplateResponse,
      string
    >({
      query: (id) => ({
        url: `/notification/template/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Notification"],
    }),

    getNotificationTemplateLanguage: builder.query<
      NotificationTemplateLanguageResponse,
      string
    >({
      query: (id) => ({
        url: `/notification/template/language/${id}`,
        method: "GET",
      }),
      providesTags: ["Notification"],
    }),

    getLanguageOptions: builder.query<{ value: string; label: string }[], void>(
      {
        query: () => ({
          url: "/notification/language-options",
          method: "GET",
        }),
        transformResponse: (response: any) => {
          return response.data || [];
        },
      }
    ),
  }),
});

export const {
  useGetNotificationsQuery,
  useUpdateNotificationSettingMutation,
  useGetNotificationSettingQuery,
  useConfigureEmailSettingsMutation,
  useGetEmailSettingsQuery,
  useGetAllNotficationTemplateQuery,
  useCreateNotificationTemplateLanguageMutation,
  useUpdateNotificationTemplateLanguageMutation,
  useDeleteNotificationTemplateMutation,
  useGetNotificationTemplateLanguageQuery,
  useGetLanguageOptionsQuery,
} = notificationApi;
