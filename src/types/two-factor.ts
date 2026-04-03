import { BaseResponse } from "./response";

export interface TwoFactorMethod {
  id: string;
  type: TwoFactorMethodType;
  name: string;
  description: string;
  isEnabled: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthenticatorMethod extends TwoFactorMethod {
  type: "2FA_AUTHENTICATOR";
  authenticatorType: AuthenticatorType;
  secretKey?: string;
  qrCode?: string;
}

// NOTE: Cannot use typeof AVAILABLE_TWO_FACTOR_METHODS[number] here due to circular dependency between types and constants.
export type TwoFactorMethodType =
  | "2FA_AUTHENTICATOR"
  | "2FA_EMAIL"
  | "2FA_TELEGRAM"
  | "2FA_ZALO"
  | "2FA_SMS";

export type AuthenticatorType = "AUTHENTICATOR_APP";

export interface TwoFactorSettings {
  isEnabled: boolean;
  methods: TwoFactorMethod[];
}

export interface AddTwoFactorMethodRequest {
  type: TwoFactorMethodType;
  authenticatorType?: AuthenticatorType;
}

export interface EnableTwoFactorMethodRequest {
  methodId: string;
  isEnabled: boolean;
}

export interface DeleteTwoFactorMethodRequest {
  methodId: string;
}

// Types matching the backend API
export interface TwoFAMethodsData {
  enabled: boolean;
  methods: Array<{
    key: string;
    type?: string;
    value: string;
    dataType: string;
  }>;
}

export interface AddMethodData {
  qrCode?: string;
  secret?: string;
  token?: string;
}

export interface TwoFAStatusResponse extends BaseResponse<TwoFAMethodsData> {}

export interface AddMethodRequest {
  method: string;
  provider?: string;
  value: string;
}

export interface AddMethodResponse extends BaseResponse<AddMethodData> {}

export interface VerifyRequest {
  method: string;
  provider?: string;
  code: string;
  token?: string;
  value?: string;
}

export interface VerifyResponse extends BaseResponse<any> {}

export interface Disable2FAResponse extends BaseResponse<any> {}

// Send OTP by employee code
export interface SendOtpByEmployeeCodeRequest {
  employeeCode: string;
}

export interface SendOtpByEmployeeCodeData {
  token: string;
  emailSent: boolean;
  telegramSent: boolean;
}

export interface SendOtpByEmployeeCodeResponse
  extends BaseResponse<SendOtpByEmployeeCodeData> {}

// Verify OTP by employee code
export interface VerifyOtpByEmployeeCodeRequest {
  employeeCode: string;
  emailOtp: string;
  token: string;
}

export interface VerifyOtpByEmployeeCodeData {
  success: boolean;
  message: string;
}

export interface VerifyOtpByEmployeeCodeResponse
  extends BaseResponse<VerifyOtpByEmployeeCodeData> {}
