"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type RightActionsCardProps = {
  voucherCount?: number;
  onOpenVoucher: () => void;
  loyaltyPoints?: number;
  onOpenPoints: () => void;
  promotions?: string[];
};

const RightActionsCard: React.FC<RightActionsCardProps> = ({
  voucherCount,
  onOpenVoucher,
  loyaltyPoints,
  onOpenPoints,
}) => {
  return (
    <Card>
      <CardContent className="pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">Voucher</div>
            <div className="text-xs text-muted-foreground">
              {voucherCount
                ? `Bạn có ${voucherCount} voucher có thể dùng`
                : "Không có voucher"}
            </div>
          </div>
          <Button
            size="sm"
            variant="default"
            cursor={true}
            onClick={onOpenVoucher}
          >
            Chọn voucher
          </Button>
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">Điểm tích luỹ</div>
            <div className="text-xs text-muted-foreground">
              {loyaltyPoints
                ? `Bạn còn ${loyaltyPoints} điểm có thể sử dụng`
                : "Không có điểm tích luỹ"}
            </div>
          </div>
          <Button
            size="sm"
            variant="default"
            cursor={true}
            onClick={onOpenPoints}
          >
            Dùng điểm tích luỹ
          </Button>
        </div>
        <Separator />
      </CardContent>
    </Card>
  );
};

export default RightActionsCard;
