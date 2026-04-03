"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { POS_CONFIG } from "@/app/(pos)/constants/pos-constants";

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
  const form = useForm<{ points: string }>({
    defaultValues: { points: "" },
    mode: "onChange",
  });
  const pointsStr = form.watch("points");
  const pointsNum = parseInt(pointsStr || "") || 0;
  const pointsValue = pointsNum * POS_CONFIG.POINTS_TO_VND_RATE;
  const invalid = !pointsStr || pointsNum <= 0 || pointsNum > customerPoints;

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
                {...form.register("points")}
                placeholder="0"
                className="w-20"
                min="0"
                max={customerPoints}
              />
              <span className="text-sm text-muted-foreground">
                điểm để thanh toán cho đơn hàng (1 điểm = 1.000 VNĐ)
              </span>
            </div>
            {pointsStr && (
              <div className="text-xs text-muted-foreground">
                Giá trị: {pointsValue.toLocaleString("vi-VN")} VNĐ (1 điểm =
                1.000 VNĐ)
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                form.reset({ points: "" });
              }}
            >
              Thoát
            </Button>
            <Button
              onClick={() => {
                if (invalid) return;
                onRedeem(pointsNum);
                onOpenChange(false);
                form.reset({ points: "" });
              }}
              disabled={invalid}
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
