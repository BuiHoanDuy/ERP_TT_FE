import React from "react";
import { Button } from "@/components/ui/button";
import { CreditCard, Receipt, Download } from "lucide-react";

interface SummaryActionsProps {
  onPayment: () => void;
  onPrint: () => void;
  onExport: () => void;
}

export default function SummaryActions({
  onPayment,
  onPrint,
  onExport,
}: SummaryActionsProps) {
  return (
    <div className="flex gap-2">
      <Button onClick={onPayment} className="flex-1">
        <CreditCard className="h-4 w-4 mr-2" />
        Thanh toán
      </Button>
      <Button variant="outline" onClick={onPrint}>
        <Receipt className="h-4 w-4 mr-2" />
        In hóa đơn
      </Button>
      <Button variant="outline" onClick={onExport}>
        <Download className="h-4 w-4 mr-2" />
        Xuất
      </Button>
    </div>
  );
}
