"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PointsRedeemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerPoints: number;
  onRedeem: (points: number) => void;
}

export default function PointsRedeemDialog({
  open,
  onOpenChange,
  customerPoints,
  onRedeem,
}: PointsRedeemDialogProps) {
  const [pointsToUse, setPointsToUse] = useState<string>("");

  const handleConfirm = () => {
    const points = parseInt(pointsToUse) || 0;
    if (points > 0 && points <= customerPoints) {
      onRedeem(points);
      onOpenChange(false);
      setPointsToUse("");
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    setPointsToUse("");
  };

  const pointsValue = (parseInt(pointsToUse) || 0) * 1000; // 1 điểm = 1.000 VNĐ

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Đổi điểm</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="points" className="text-sm">
              Sử dụng
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="points"
                type="number"
                value={pointsToUse}
                onChange={(e) => setPointsToUse(e.target.value)}
                placeholder="0"
                className="w-20"
                min="0"
                max={customerPoints}
              />
              <span className="text-sm text-muted-foreground">
                điểm để thanh toán cho đơn hàng (1 điểm = 1.000 VNĐ)
              </span>
            </div>
            {pointsToUse && (
              <div className="text-xs text-muted-foreground">
                Giá trị: {pointsValue.toLocaleString("vi-VN")} VNĐ
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleCancel}>
              Thoát
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={
                !pointsToUse ||
                parseInt(pointsToUse) <= 0 ||
                parseInt(pointsToUse) > customerPoints
              }
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
