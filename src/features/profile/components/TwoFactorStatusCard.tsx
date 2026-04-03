"use client";

import { Shield, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

interface TwoFactorStatusCardProps {
  is2FAEnabled: boolean;
  pendingEnable: boolean;
  isDisabling: boolean;
  onToggle: (enabled: boolean) => void;
  children: React.ReactNode;
}

export function TwoFactorStatusCard({
  is2FAEnabled,
  pendingEnable,
  isDisabling,
  onToggle,
  children,
}: TwoFactorStatusCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Bảo mật hai yếu tố
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Bật 2FA</span>
            <Switch
              checked={is2FAEnabled || pendingEnable}
              onCheckedChange={onToggle}
              disabled={isDisabling}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!is2FAEnabled && !pendingEnable ? (
          <div className="flex items-center gap-2 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <span className="text-sm text-yellow-800">
              Bảo mật hai yếu tố hiện đang tắt. Bật để tăng cường bảo mật cho
              tài khoản của bạn.
            </span>
          </div>
        ) : (
          <>{children}</>
        )}
      </CardContent>
    </Card>
  );
}
