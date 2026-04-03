"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Voucher } from "@/types/voucher";
import { VoucherTable } from "./voucher-tables";

export function VouchersListingContent({
  vouchers,
  totalVouchers,
  columns,
  onAdd,
}: {
  vouchers: Voucher[];
  totalVouchers: number;
  columns: ColumnDef<Voucher, any>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}) {
  return (
    <div className="space-y-4">
      <VoucherTable
        data={vouchers}
        totalItems={totalVouchers}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
