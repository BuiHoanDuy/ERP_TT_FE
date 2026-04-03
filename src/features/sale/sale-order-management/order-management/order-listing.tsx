"use client";

import { ColumnDef } from "@tanstack/react-table";
import { OrderDisplay } from "@/types/order";
import { OrderTable } from "./order-table";

interface OrderListingContentProps {
  orders: OrderDisplay[];
  totalOrders: number;
  columns: ColumnDef<OrderDisplay, unknown>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}

export function OrderListingContent({
  orders,
  totalOrders,
  columns,
}: OrderListingContentProps) {
  return (
    <div className="space-y-4 w-full">
      <OrderTable data={orders} totalItems={totalOrders} columns={columns} />
    </div>
  );
}
