"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type OrderNoteCardProps = {
  note: string;
  onChange: (value: string) => void;
};

const OrderNoteCard: React.FC<OrderNoteCardProps> = ({ note, onChange }) => {
  return (
    <Card>
      <CardHeader className="py-3">
        <CardTitle className="text-base">Ghi chú đơn hàng</CardTitle>
      </CardHeader>
      <CardContent>
        <Textarea
          placeholder="Nhập ghi chú cho đơn hàng"
          className="h-28"
          value={note}
          onChange={(e) => onChange(e.target.value)}
        />
      </CardContent>
    </Card>
  );
};

export default OrderNoteCard;
