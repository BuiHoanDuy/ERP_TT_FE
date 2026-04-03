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
import { User } from "lucide-react";

type LoyaltyPointsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerName?: string;
  points?: number;
  onReset?: () => void;
  onUsePoints?: (points: number) => void;
};

const LoyaltyPointsModal: React.FC<LoyaltyPointsModalProps> = ({
  open,
  onOpenChange,
  customerName,
  points = 0,
  onReset,
  onUsePoints,
}) => {
  const [pointsToUse, setPointsToUse] = useState<number>(0);

  const handleUsePoints = () => {
    if (onUsePoints && pointsToUse > 0 && pointsToUse <= points) {
      onUsePoints(pointsToUse);
      onOpenChange(false);
    }
  };

  const handleReset = () => {
    setPointsToUse(0);
    onReset?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            SỬ DỤNG ĐIỂM TÍCH LUỸ
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-800 mb-3">
              THÔNG TIN KHÁCH HÀNG
            </div>
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-gray-500" />
              <span>{customerName || "--"}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="ml-6">Điểm hiện có</span>
              <span className="font-medium">
                {points.toLocaleString()} điểm
              </span>
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="points-to-use" className="text-sm font-medium">
                  Số điểm muốn sử dụng
                </Label>
                <Input
                  id="points-to-use"
                  type="number"
                  value={pointsToUse}
                  onChange={(e) =>
                    setPointsToUse(Math.max(0, parseInt(e.target.value) || 0))
                  }
                  max={points}
                  min={0}
                  className="mt-1"
                  placeholder="Nhập số điểm muốn sử dụng"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Tối đa: {points.toLocaleString()} điểm (1 điểm = 1,000 VND)
                </div>
              </div>

              {pointsToUse > 0 && (
                <div className="bg-blue-50 p-3 rounded-md">
                  <div className="text-sm text-blue-800">
                    <div className="flex justify-between">
                      <span>Giá trị giảm:</span>
                      <span className="font-medium">
                        {(pointsToUse * 1000).toLocaleString()} VND
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              className="text-red-600 border-red-200"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button variant="outline" onClick={handleReset}>
              Làm lại
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={handleUsePoints}
              disabled={pointsToUse <= 0 || pointsToUse > points}
            >
              Sử dụng điểm
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoyaltyPointsModal;
