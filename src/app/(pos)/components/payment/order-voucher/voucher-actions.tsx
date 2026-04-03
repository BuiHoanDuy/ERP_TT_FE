"use client";
import React from "react";
import { Button } from "@/components/ui/button";

export default function VoucherActions({
  onCancel,
  onApply,
  isApplyDisabled,
}: {
  onCancel: () => void;
  onApply: () => void;
  isApplyDisabled: boolean;
}) {
  return (
    <div className="flex justify-end gap-2 pt-2 border-t">
      <Button variant="secondary" onClick={onCancel}>
        Hủy
      </Button>
      <Button onClick={onApply} disabled={isApplyDisabled}>
        Áp dụng
      </Button>
    </div>
  );
}
