import { TwoFactorMethodType, AuthenticatorType } from "@/types/two-factor";

// The order of AVAILABLE_TWO_FACTOR_METHODS must match the keys of TWO_FACTOR_METHODS for index-based referencing elsewhere in the codebase.
export const TWO_FACTOR_METHODS = {
  "2FA_AUTHENTICATOR": {
    name: "Authenticator App",
    description:
      "Sử dụng bất kỳ ứng dụng xác thực nào như Google Authenticator, Microsoft Authenticator, Okta Verify, Authy, 1Password, hoặc các ứng dụng tương tự",
    icon: "Smartphone",
  },
  "2FA_EMAIL": {
    name: "Email",
    description: "Nhận mã xác thực qua email",
    icon: "Mail",
  },
  "2FA_TELEGRAM": {
    name: "Telegram",
    description: "Nhận mã xác thực qua Telegram",
    icon: "telegram",
  },
  "2FA_ZALO": {
    name: "Zalo",
    description: "Nhận mã xác thực qua Zalo",
    icon: "zalo",
  },
  "2FA_SMS": {
    name: "SMS",
    description: "Nhận mã xác thực qua tin nhắn",
    icon: "MessageSquare",
  },
} as const;

export const AUTHENTICATOR_TYPES = {
  AUTHENTICATOR_APP: {
    name: "Authenticator App",
    description:
      "Sử dụng bất kỳ ứng dụng xác thực nào để xác thực tài khoản. Các ứng dụng phổ biến bao gồm: Google Authenticator, Microsoft Authenticator, Okta Verify, Authy, 1Password, Bitwarden, và nhiều ứng dụng khác",
    icon: "smartphone",
  },
} as const;

// The order here must match the keys of TWO_FACTOR_METHODS for index-based referencing
export const AVAILABLE_TWO_FACTOR_METHODS: TwoFactorMethodType[] = [
  "2FA_AUTHENTICATOR",
  "2FA_EMAIL",
  "2FA_TELEGRAM",
  "2FA_ZALO",
  "2FA_SMS",
];

export const AVAILABLE_AUTHENTICATOR_TYPES: AuthenticatorType[] = [
  "AUTHENTICATOR_APP",
];
