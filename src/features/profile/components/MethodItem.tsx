"use client";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  TWO_FACTOR_METHODS,
  AUTHENTICATOR_TYPES,
  AVAILABLE_TWO_FACTOR_METHODS,
} from "@/constants/two-factor";
import { Icons } from "@/components/icons";
import { AuthenticatorType } from "@/types/two-factor";

interface MethodItemProps {
  method: any;
  index: number;
  onRemove: (method: any) => Promise<void>;
  isRemoving: boolean;
  isSendingOtp: boolean;
}

export function MethodItem({
  method,
  index,
  onRemove,
  isRemoving,
  isSendingOtp,
}: MethodItemProps) {
  const getMethodIcon = (methodType: string) => {
    switch (methodType) {
      case AVAILABLE_TWO_FACTOR_METHODS[0]:
        return <Icons.smartphone className="h-4 w-4" />;
      case AVAILABLE_TWO_FACTOR_METHODS[4]:
        return <Icons.message className="h-4 w-4" />;
      case AVAILABLE_TWO_FACTOR_METHODS[1]:
        return <Icons.mail className="h-4 w-4" />;
      case AVAILABLE_TWO_FACTOR_METHODS[2]:
        return <Icons.telegram className="h-4 w-4" />;
      case AVAILABLE_TWO_FACTOR_METHODS[3]:
        return <Icons.zalo size={16} />;
      default:
        return <Icons.smartphone className="h-4 w-4" />;
    }
  };

  return (
    <div
      key={method.key + index}
      className="flex items-center justify-between p-4 border rounded-lg"
    >
      <div className="flex items-center gap-3">
        {method.key === AVAILABLE_TWO_FACTOR_METHODS[0] &&
        method.type &&
        AUTHENTICATOR_TYPES[method.type as AuthenticatorType] ? (
          <>
            {(() => {
              const iconKey = AUTHENTICATOR_TYPES[
                method.type as AuthenticatorType
              ].icon as keyof typeof Icons;
              const Icon = Icons[iconKey];
              return <Icon className="h-6 w-6" />;
            })()}
            <div>
              <h4 className="font-medium">
                {AUTHENTICATOR_TYPES[method.type as AuthenticatorType].name}
              </h4>
              <p className="text-sm text-gray-600">
                Sử dụng ứng dụng xác thực Authenticator mà bạn đã thiết lập để
                xác thực tài khoản
              </p>
            </div>
          </>
        ) : (
          <>
            {getMethodIcon(method.key)}
            <div>
              <h4 className="font-medium">
                {TWO_FACTOR_METHODS[
                  method.key as keyof typeof TWO_FACTOR_METHODS
                ]?.name || method.key}
              </h4>
              <p className="text-sm text-gray-600">
                {TWO_FACTOR_METHODS[
                  method.key as keyof typeof TWO_FACTOR_METHODS
                ]?.description || method.type}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Always show remove button for all methods */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className="text-red-500 hover:text-red-700"
            title="Xóa phương thức"
            disabled={isRemoving || isSendingOtp}
          >
            {isSendingOtp ? (
              <Icons.spinner className="animate-spin h-5 w-5" />
            ) : (
              <Trash2 className="h-5 w-5" />
            )}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Bạn có chắc muốn xóa phương thức này?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Thao tác này sẽ gỡ phương thức xác thực này khỏi tài khoản của
              bạn.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => onRemove(method)}
              disabled={isRemoving || isSendingOtp}
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
