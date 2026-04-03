"use client";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface ScanDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onManualSubmit: (code: string) => void;
}

export default function ScanDialog({
  open,
  onOpenChange,
  onManualSubmit,
}: ScanDialogProps) {
  const [value, setValue] = React.useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && value.trim()) {
      onManualSubmit(value.trim());
      setValue("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Quét/nhập mã vạch</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Input
            autoFocus
            placeholder="Đưa mã vạch vào máy quét hoặc nhập thủ công và Enter"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
