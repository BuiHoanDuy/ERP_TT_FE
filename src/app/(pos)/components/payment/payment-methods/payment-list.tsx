import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconTrash } from "@tabler/icons-react";
import { PaymentEntry } from "./hooks/use-payment-methods";

const PAYMENT_METHOD_LABELS = {
  cash: "Tiền mặt",
  card: "Thẻ tín dụng",
  bank: "Chuyển khoản",
  momo: "Ví điện tử",
};

interface PaymentListProps {
  payments: PaymentEntry[];
  onUpdatePayment: (id: string, updates: Partial<PaymentEntry>) => void;
  onRemovePayment: (id: string) => void;
}

export default function PaymentList({
  payments,
  onUpdatePayment,
  onRemovePayment,
}: PaymentListProps) {
  if (payments.length === 0) {
    return (
      <div className="text-center py-2.5 text-muted-foreground text-[11px]">
        Chưa có thanh toán nào
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-medium text-muted-foreground mb-1">
        Danh sách thanh toán ({payments.length})
      </div>

      <ScrollArea className="h-36 border rounded-lg p-2">
        <div className="space-y-1">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="flex items-center gap-2 p-1.5 border rounded bg-muted/30"
            >
              <div className="w-20 text-[11px] font-medium text-muted-foreground">
                {
                  PAYMENT_METHOD_LABELS[
                    payment.method as keyof typeof PAYMENT_METHOD_LABELS
                  ]
                }
              </div>

              <Input
                type="number"
                value={payment.amount}
                onChange={(e) =>
                  onUpdatePayment(payment.id, {
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
                className="flex-1 text-[11px] h-7"
                placeholder="0"
              />

              <Button
                variant="outline"
                size="sm"
                onClick={() => onRemovePayment(payment.id)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50 px-2 h-7"
              >
                <IconTrash className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
