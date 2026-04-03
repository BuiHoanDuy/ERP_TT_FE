"use client";

import { Smartphone, ChevronRight } from "lucide-react";

import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Icons } from "@/components/icons";

import { TwoFactorMethodType } from "@/types/two-factor";
import {
  AVAILABLE_TWO_FACTOR_METHODS,
  TWO_FACTOR_METHODS,
} from "@/constants/two-factor";

interface AddMethodDialogProps {
  availableMethods: TwoFactorMethodType[];
  isAddingEmail?: boolean;
  onMethodSelect: (methodType: TwoFactorMethodType) => void;
  hasAuthenticatorApp?: boolean;
}

export function AddMethodDialog({
  availableMethods,
  onMethodSelect,
  isAddingEmail,
  hasAuthenticatorApp = false,
}: AddMethodDialogProps) {
  const getMethodIcon = (methodType: TwoFactorMethodType) => {
    switch (methodType) {
      case AVAILABLE_TWO_FACTOR_METHODS[0]:
        const SmartphoneIcon = Icons.smartphone;
        return <SmartphoneIcon className="h-4 w-4 text-blue-600" />;
      case AVAILABLE_TWO_FACTOR_METHODS[4]:
        const SMSIcon = Icons.message;
        return <SMSIcon className="h-4 w-4 text-green-600" />;
      case AVAILABLE_TWO_FACTOR_METHODS[1]:
        const EmailIcon = Icons.mail;
        return <EmailIcon className="h-4 w-4 text-purple-600" />;
      case AVAILABLE_TWO_FACTOR_METHODS[2]:
        const TelegramIcon = Icons.telegram;
        return <TelegramIcon className="h-4 w-4" />;
      case AVAILABLE_TWO_FACTOR_METHODS[3]:
        const ZaloIcon = Icons.zalo;
        return <ZaloIcon size={16} />;
      default:
        return <Smartphone className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <DialogContent className="sm:max-w-sm">
      <DialogHeader className="text-center">
        <DialogTitle className="text-lg font-semibold">
          Chọn phương thức 2FA
        </DialogTitle>
        <DialogDescription className="text-sm text-gray-500">
          Chọn cách xác thực hai yếu tố cho tài khoản của bạn
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2 mt-4">
        {availableMethods.map((methodType) => {
          const methodInfo = TWO_FACTOR_METHODS[methodType];
          // Determine if this method is under development
          const isDeveloping = [
            AVAILABLE_TWO_FACTOR_METHODS[3],
            AVAILABLE_TWO_FACTOR_METHODS[2],
            AVAILABLE_TWO_FACTOR_METHODS[4],
          ].includes(methodType);
          return (
            <button
              key={methodType}
              onClick={() => !isDeveloping && onMethodSelect(methodType)}
              className={`w-full p-3 text-left rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group ${isDeveloping ? "opacity-60 cursor-not-allowed" : ""}`}
              disabled={isAddingEmail || isDeveloping}
              type="button"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                    {getMethodIcon(methodType)}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 group-hover:text-blue-900 transition-colors flex items-center gap-2">
                      {methodInfo.name}
                      {isDeveloping && (
                        <span className="ml-2 px-2 py-0.5 text-xs rounded bg-yellow-100 text-yellow-800 border border-yellow-200">
                          đang phát triển
                        </span>
                      )}
                    </h3>
                    {methodType === AVAILABLE_TWO_FACTOR_METHODS[0] ? (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Sử dụng bất kỳ ứng dụng xác thực nào như{" "}
                        <strong>Google Authenticator</strong>,{" "}
                        <strong>Microsoft Authenticator</strong>,{" "}
                        <strong>Okta Verify</strong>, <strong>Authy</strong>,{" "}
                        <strong>1Password</strong>, hoặc các ứng dụng tương tự
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {methodInfo.description}
                      </p>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
              </div>
            </button>
          );
        })}

        {availableMethods.length === 0 && (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <Smartphone className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-sm text-gray-500 mb-2">
              {hasAuthenticatorApp
                ? "Ứng dụng xác thực đã được thiết lập"
                : "Tất cả phương thức đã được thiết lập"}
            </p>
            <p className="text-xs text-gray-400">
              {hasAuthenticatorApp
                ? "Bạn chỉ có thể sử dụng một ứng dụng xác thực. Xóa ứng dụng hiện tại để thay đổi."
                : "Bạn có thể thêm phương thức khác hoặc xóa phương thức hiện tại để thay đổi"}
            </p>
          </div>
        )}
      </div>
    </DialogContent>
  );
}
