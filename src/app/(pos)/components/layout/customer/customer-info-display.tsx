import React from "react";
import { Button } from "@/components/ui/button";
import { UserRound, X } from "lucide-react";

export type Customer = {
  id: string;
  name: string;
  phone?: string;
  points?: number;
};

interface CustomerInfoDisplayProps {
  customer: Customer;
  onRemove: () => void;
  onRedeemPoints: () => void;
}

export default function CustomerInfoDisplay({
  customer,
  onRemove,
  onRedeemPoints,
}: CustomerInfoDisplayProps) {
  return (
    <div className="mt-0.5 rounded-md border p-2">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <UserRound className="h-4 w-4 text-blue-500" />
          <div className="text-sm font-medium">
            {customer.name} - {customer.phone}
          </div>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6"
          onClick={onRemove}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
        <span>Công nợ: 0</span>
        <span
          className="cursor-pointer hover:text-blue-600 hover:underline"
          title="Click để đổi điểm"
          onClick={onRedeemPoints}
        >
          Điểm: {customer.points ?? 0}
        </span>
      </div>
    </div>
  );
}
