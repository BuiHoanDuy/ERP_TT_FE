"use client";

import { Smartphone, ChevronRight } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { AuthenticatorType } from "@/types/two-factor";
import {
  AUTHENTICATOR_TYPES,
  AVAILABLE_AUTHENTICATOR_TYPES,
} from "@/constants/two-factor";

interface AuthenticatorTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTypeSelect: (authenticatorType: AuthenticatorType) => void;
  disabledTypes?: AuthenticatorType[];
}

export function AuthenticatorTypeDialog({
  open,
  onOpenChange,
  onTypeSelect,
  disabledTypes = [], // NEW
}: AuthenticatorTypeDialogProps) {
  const getAuthenticatorIcon = (type: AuthenticatorType) => {
    switch (type) {
      case AVAILABLE_AUTHENTICATOR_TYPES[0]:
        return <Smartphone className="h-4 w-4" />;
      default:
        return <Smartphone className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader className="text-center">
          <DialogTitle className="text-lg font-semibold">
            Chọn ứng dụng xác thực
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            Chọn ứng dụng xác thực bạn muốn sử dụng
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 mt-4">
          {AVAILABLE_AUTHENTICATOR_TYPES.map((authenticatorType) => {
            const typeInfo = AUTHENTICATOR_TYPES[authenticatorType];
            const isDisabled = disabledTypes.includes(authenticatorType);
            return (
              <button
                key={authenticatorType}
                onClick={() => !isDisabled && onTypeSelect(authenticatorType)}
                className={`w-full p-3 text-left rounded-lg border border-gray-200 transition-all duration-200 group flex items-center justify-between ${isDisabled ? "opacity-60 cursor-not-allowed" : "hover:border-blue-300 hover:bg-blue-50"}`}
                disabled={isDisabled}
                type="button"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                    {getAuthenticatorIcon(authenticatorType)}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 group-hover:text-blue-900 transition-colors flex items-center gap-2">
                      {typeInfo.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {typeInfo.description}
                    </p>
                  </div>
                </div>
                <div>
                  {isDisabled ? (
                    <span className="ml-2 px-2 py-0.5 text-xs rounded bg-gray-200 text-gray-600 border border-gray-300">
                      Đã thêm
                    </span>
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
