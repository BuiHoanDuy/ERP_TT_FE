"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";

export type PaymentRow = {
  id: string;
  method?: string;
  amount?: number;
  cashier?: string;
  date?: Date | undefined;
  status?: "pending" | "confirmed";
  isEditing?: boolean;
  txnId?: string;
  bank?: string;
  transferNote?: string;
  updatedBy?: string;
};

type PaymentsTableProps = {
  rows: PaymentRow[];
  onChangeRow: (id: string, patch: Partial<PaymentRow>) => void;
  onToggleEdit: (id: string, editing: boolean) => void;
  onRemoveRow: (id: string) => void;
  onAddRow?: () => void;
  orderTotal?: number;
  remainingAmount?: number;
  cashiersOptions?: { value: string; label: string }[];
  canAddRow?: boolean;
};

const PaymentsTable: React.FC<PaymentsTableProps> = ({
  rows,
  onChangeRow,
  onToggleEdit,
  onRemoveRow,
  onAddRow,
  orderTotal = 0,
  remainingAmount = 0,
  cashiersOptions = [],
  canAddRow = true,
}) => {
  const [openAmountForId, setOpenAmountForId] = React.useState<string | null>(
    null
  );
  const [customAmount, setCustomAmount] = React.useState<string>("");

  const popularAmounts = React.useMemo(() => [100000, 200000, 500000], []);

  const handlePickAmount = (rowId: string, value: number) => {
    // Calculate current total excluding this row
    const currentTotal = rows.reduce((sum, r) => {
      return sum + (r.id === rowId ? 0 : r.amount || 0);
    }, 0);

    // Check if adding this amount would exceed order total
    if (currentTotal + value > orderTotal) {
      const maxAllowed = Math.max(0, orderTotal - currentTotal);
      onChangeRow(rowId, { amount: maxAllowed });
    } else {
      onChangeRow(rowId, { amount: value });
    }
    setOpenAmountForId(null);
  };

  const handlePickFullAmount = (rowId: string) => {
    const rounded = Math.max(0, Math.round(remainingAmount));
    onChangeRow(rowId, { amount: rounded, status: "confirmed" as any });
    setOpenAmountForId(null);
  };

  const handleApplyCustom = (rowId: string) => {
    const parsed = parseInt((customAmount || "").replace(/[^0-9]/g, ""), 10);
    if (!isNaN(parsed)) {
      // Calculate current total excluding this row
      const currentTotal = rows.reduce((sum, r) => {
        return sum + (r.id === rowId ? 0 : r.amount || 0);
      }, 0);

      // Check if adding this amount would exceed order total
      if (currentTotal + parsed > orderTotal) {
        const maxAllowed = Math.max(0, orderTotal - currentTotal);
        onChangeRow(rowId, { amount: maxAllowed });
      } else {
        onChangeRow(rowId, { amount: parsed });
      }
    }
    setOpenAmountForId(null);
  };

  return (
    <div className="rounded-md border overflow-hidden bg-white shadow-sm">
      <div className="grid grid-cols-12 bg-muted/60 text-xs font-medium text-muted-foreground px-4 py-2">
        <div className="col-span-1">Lần</div>
        <div className="col-span-2">Phương thức</div>
        <div className="col-span-2">Số tiền</div>
        <div className="col-span-2">Thu ngân</div>
        <div className="col-span-2">Ngày</div>
        <div className="col-span-3">Trạng thái</div>
      </div>
      {rows.map((r, idx) => (
        <React.Fragment key={r.id}>
          <div className="grid grid-cols-12 items-center px-4 py-3 border-t gap-2">
            <div className="col-span-1 text-sm">Lần {idx + 1}</div>
            <div className="col-span-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-8 w-full justify-between"
                    disabled={!r.isEditing}
                  >
                    <span className="truncate text-sm">
                      {(() => {
                        const labels: Record<string, string> = {
                          CASH: "Tiền Mặt",
                          CARD: "Quẹt Thẻ",
                          ACB: "Ngân Hàng ACB",
                          VCB: "Ngân Hàng VCB",
                          MB: "Ngân Hàng MB",
                        };
                        return r.method
                          ? labels[r.method] || r.method
                          : "--Chọn--";
                      })()}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuItem
                    onClick={() => onChangeRow(r.id, { method: "CASH" })}
                    disabled={!r.isEditing}
                  >
                    Tiền Mặt
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onChangeRow(r.id, { method: "CARD" })}
                    disabled={!r.isEditing}
                  >
                    Quẹt Thẻ
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-blue-600"
                    disabled={!r.isEditing}
                  >
                    + Thêm ngân hàng
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onChangeRow(r.id, { method: "ACB" })}
                    disabled={!r.isEditing}
                  >
                    Ngân Hàng ACB
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onChangeRow(r.id, { method: "VCB" })}
                    disabled={!r.isEditing}
                  >
                    Ngân Hàng VCB
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onChangeRow(r.id, { method: "MB" })}
                    disabled={!r.isEditing}
                  >
                    Ngân Hàng MB
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="col-span-2">
              <Popover
                open={openAmountForId === r.id}
                onOpenChange={(o) => {
                  if (o) {
                    setCustomAmount((r.amount ?? "").toString());
                    setOpenAmountForId(r.id);
                  } else {
                    setOpenAmountForId(null);
                  }
                }}
              >
                <PopoverTrigger asChild>
                  <CurrencyInput
                    className="h-8"
                    placeholder="0"
                    value={r.amount}
                    onChange={(value) => {
                      // Calculate current total excluding this row
                      const currentTotal = rows.reduce((sum, row) => {
                        return sum + (row.id === r.id ? 0 : row.amount || 0);
                      }, 0);

                      // Limit the value to not exceed order total
                      const maxAllowed = Math.max(0, orderTotal - currentTotal);
                      const limitedValue = Math.min(value, maxAllowed);

                      onChangeRow(r.id, { amount: limitedValue });
                      if (r.isEditing && openAmountForId !== r.id)
                        setOpenAmountForId(r.id);
                    }}
                    onFocus={() => {
                      if (r.isEditing) setOpenAmountForId(r.id);
                    }}
                    disabled={!r.isEditing}
                  />
                </PopoverTrigger>
                <PopoverContent align="start" className="w-64 p-2">
                  <div className="text-xs text-muted-foreground mb-2">
                    Chọn nhanh số tiền
                  </div>
                  <div className="text-xs text-blue-600 mb-2 font-medium">
                    Tối đa:{" "}
                    {(
                      orderTotal -
                      rows.reduce(
                        (sum, row) =>
                          sum + (row.id === r.id ? 0 : row.amount || 0),
                        0
                      )
                    ).toLocaleString()}
                    đ
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {popularAmounts.map((amt) => (
                      <Button
                        key={amt}
                        variant="secondary"
                        size="sm"
                        className="transition-colors hover:bg-muted"
                        onClick={() => handlePickAmount(r.id, amt)}
                      >
                        {amt.toLocaleString()}
                      </Button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground">
                      Hoặc nhập số tiền
                    </div>
                    <div className="flex items-center gap-2">
                      <CurrencyInput
                        className="h-8"
                        placeholder="Nhập số tiền"
                        value={parseInt(customAmount) || 0}
                        onChange={(value) => setCustomAmount(value.toString())}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleApplyCustom(r.id);
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        className="transition-colors hover:bg-muted"
                        onClick={() => handleApplyCustom(r.id)}
                      >
                        Áp dụng
                      </Button>
                    </div>
                    <Button
                      size="sm"
                      className="w-full transition-colors hover:bg-muted"
                      onClick={() => handlePickFullAmount(r.id)}
                    >
                      Toàn bộ ({remainingAmount.toLocaleString()}đ)
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="col-span-2">
              <Select
                value={r.cashier}
                onValueChange={(v) => onChangeRow(r.id, { cashier: v })}
                disabled={!r.isEditing}
              >
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="--Chọn--" />
                </SelectTrigger>
                <SelectContent>
                  {cashiersOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <DatePicker
                className="w-full"
                value={r.date}
                onChange={(v) => onChangeRow(r.id, { date: v })}
                disabled={!r.isEditing}
              />
            </div>
            <div className="col-span-3 flex items-center justify-between">
              <Select
                value={r.status}
                onValueChange={(v) => onChangeRow(r.id, { status: v as any })}
                disabled={!r.isEditing}
              >
                <SelectTrigger className="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="confirmed">Đã thanh toán</SelectItem>
                  <SelectItem value="pending">Chưa thanh toán</SelectItem>
                </SelectContent>
              </Select>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {!r.isEditing && (
                    <DropdownMenuItem onClick={() => onToggleEdit(r.id, true)}>
                      Sửa
                    </DropdownMenuItem>
                  )}
                  {r.isEditing && (
                    <>
                      <DropdownMenuItem
                        onClick={() => onToggleEdit(r.id, false)}
                      >
                        Lưu
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onToggleEdit(r.id, false)}
                      >
                        Hủy
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600"
                    onClick={() => onRemoveRow(r.id)}
                  >
                    Xóa
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </React.Fragment>
      ))}
      {onAddRow && (
        <div className="px-3 py-2 border-t">
          <Button variant="outline" onClick={onAddRow} disabled={!canAddRow}>
            + Thêm đợt thanh toán
          </Button>
        </div>
      )}
    </div>
  );
};

export default PaymentsTable;
