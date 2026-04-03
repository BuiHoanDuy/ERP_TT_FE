"use client";

import { Shield, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { AddMethodDialog } from "./AddMethodDialog";
import { MethodItem } from "./MethodItem";
import { TwoFactorMethodType } from "@/types/two-factor";

interface MethodListProps {
  methods: any[];
  isAddMethodOpen: boolean;
  onAddMethodDialogChange: (open: boolean) => void;
  onMethodSelect: (methodType: TwoFactorMethodType) => void;
  onRemoveMethod: (method: any) => Promise<void>;
  availableMethods: TwoFactorMethodType[];
  isAdding: boolean;
  isRemoving: boolean;
  sendingOtpMethod: string | null;
  hasAuthenticatorApp: boolean;
}

export function MethodList({
  methods,
  isAddMethodOpen,
  onAddMethodDialogChange,
  onMethodSelect,
  onRemoveMethod,
  availableMethods,
  isAdding,
  isRemoving,
  sendingOtpMethod,
  hasAuthenticatorApp,
}: MethodListProps) {
  return (
    <>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Phương thức xác thực</h3>
        <Dialog open={isAddMethodOpen} onOpenChange={onAddMethodDialogChange}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              disabled={availableMethods.length === 0}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Thêm phương thức
            </Button>
          </DialogTrigger>
          <AddMethodDialog
            availableMethods={availableMethods}
            onMethodSelect={onMethodSelect}
            isAddingEmail={isAdding}
            hasAuthenticatorApp={hasAuthenticatorApp}
          />
        </Dialog>
      </div>

      <Separator />

      {methods.length === 0 ? (
        <div className="space-y-4">
          <div className="text-center py-6 text-gray-500">
            <Shield className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Chưa có phương thức 2FA nào được thiết lập</p>
            <p className="text-sm">Thêm phương thức để bắt đầu sử dụng 2FA</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {methods.map((method, idx) => (
            <MethodItem
              key={method.key + idx}
              method={method}
              index={idx}
              onRemove={onRemoveMethod}
              isRemoving={isRemoving}
              isSendingOtp={sendingOtpMethod === method.key}
            />
          ))}
        </div>
      )}
    </>
  );
}
