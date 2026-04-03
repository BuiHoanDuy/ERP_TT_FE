import { BaseSearchRequest } from "./response";

export type Notification = {
  id: string;
  type: "system" | "news" | "promotion";
  title: string;
  createdAt: string;
  isRead: boolean;
};

export interface ConfigureNotificationSettingRequest {
  notificationType: string;
  maxRetry: number;
  maxRetentionDays: number;
  isEnabled?: boolean;
}

export interface GetNotificationSettingRequest {
  notificationType: string;
}

export interface ConfigureEmailSettingsRequest {
  host: string;
  port: number;
  email: string;
  password: string;
}

export interface NotificationSettingData {
  notificationType: string;
  settingKey: string;
  settingValue: string;
  isEnabled: boolean;
}

export interface EmailConfigData {
  host: string;
  port: number;
  email: string;
  password: string;
}

export interface GetNotificationSettingData {
  notificationType: string;
  maxRetry: number;
  maxRetentionDays: number;
  isEnabled: boolean;
}

export interface NotificationSettingResponse {
  succeeded: boolean;
  message: string;
  code: string;
  data: NotificationSettingData;
  statusCode: number;
}

export interface EmailConfigResponse {
  succeeded: boolean;
  message: string;
  code: string;
  data: EmailConfigData;
  statusCode: number;
}

export interface GetNotificationSettingResponse {
  succeeded: boolean;
  message: string;
  code: string;
  data: GetNotificationSettingData;
  statusCode: number;
}

export interface NotificationTemplate {
  Id: string;
  Name?: string;
  Type?: string;
  Subject?: string;
  Body?: string;
  IsHtml?: boolean;
  Status?: string;
  CreatedOn?: Date;
  CreatedBy?: string;
  ModifiedOn?: Date;
  ModifiedBy?: string;
  Note?: string;
  IsDefault?: boolean;
  Language?: string;
  NotiCategory?: string;
  DisplayAs?: string;
  TypeDisplayAs?: string;
  CategoryDisplayAs?: string;
}

export interface NotificationTemplateRequest extends BaseSearchRequest {
  type?: string;
  noticategory?: string;
  language?: string;
}

export interface NotificationTemplateLanguageData {
  Id: string;
  Name: string;
  Type: string;
  Subject: string;
  Body: string;
  IsHtml: boolean;
  Status: string;
  CreatedOn: Date;
  CreatedBy: string;
  ModifiedOn: Date;
  ModifiedBy: string;
  Note: string;
  IsDefault: boolean;
  Language: string;
  NotiCategory: string;
}

export interface NotificationTemplateLanguageRequest {
  Id: string;
  Name: string;
  Type: string;
  Subject: string;
  Body: string;
  IsHtml: boolean;
  Status: string;
  CreatedBy: string;
  CreatedOn: Date;
  Note: string;
  IsDefault: boolean;
  Language: string;
  NotiCategory: string;
}

export interface UpdateNotificationTemplateLanguageRequest {
  Subject?: string;
  Body?: string;
  IsHtml?: boolean;
  Note?: string;
  Language?: string;
}

export interface NotificationTemplateLanguageResponse {
  succeeded: boolean;
  message: string;
  code: string;
  data: NotificationTemplateLanguageData;
  statusCode: number;
}

export interface UpdateNotificationTemplateLanguageResponse {
  succeeded: boolean;
  message: string;
  code: string;
  data: NotificationTemplateLanguageData;
  statusCode: number;
}

export interface DeleteNotificationTemplateResponse {
  succeeded: boolean;
  message: string;
  code: string;
  data: null;
  statusCode: number;
}
