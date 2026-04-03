import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { PAYMENT_LABELS } from "@/app/(pos)/constants/pos-constants";
import { parseCurrencyToInt } from "@/app/(pos)/utils/payment-helpers";
import { useForm } from "react-hook-form";
import { useActivePayments } from "@/app/(pos)/store/use-pos-ui-store";
import {
  useAmountInputFocus,
  usePaymentMethodShortcut,
} from "@/app/(pos)/hooks/use-pos-shortcuts";
import { useGetPayTypeQuery } from "@/store/features/code/codeApi";

type SavedPayment = { method: string; amount: number };

interface PaymentSectionProps {
  selectedPaymentMethod: string;
  onPaymentMethodChange: (value: string) => void;
  onOpenPaymentModal: () => void;
  customerAmount?: number;
  onCustomerAmountChange?: (amount: number) => void;
  savedPayments?: SavedPayment[];
}

export default function PaymentSection({
  selectedPaymentMethod,
  onPaymentMethodChange,
  onOpenPaymentModal,
  customerAmount = 0,
  onCustomerAmountChange,
  savedPayments = [],
}: PaymentSectionProps) {
  const storePayments = useActivePayments();
  const form = useForm<{ amount: string }>({
    defaultValues: {
      amount: customerAmount > 0 ? customerAmount.toLocaleString("vi-VN") : "",
    },
    mode: "onChange",
  });
  const amountValue = form.watch("amount");
  const amountRef = useAmountInputFocus();
  const { ref: formAmountRef, ...amountRegister } = form.register("amount");
  const { data: payTypesRes } = useGetPayTypeQuery();
  const [selectOpen, setSelectOpen] = useState(false);

  const apiMethods = Array.isArray(payTypesRes?.data)
    ? (payTypesRes?.data as any[])
        .map((m) => ({
          value: String(m.Code),
          displayAs: m.DisplayAs || m.Value,
        }))
        .filter((m) => m.value && m.displayAs)
    : [];

  const hasCash = apiMethods.some((m) => m.value === "CASH");
  const resolvedSelectedValue = React.useMemo(() => {
    if (selectedPaymentMethod && selectedPaymentMethod.length > 0)
      return selectedPaymentMethod.toUpperCase();
    return hasCash ? "CASH" : "";
  }, [selectedPaymentMethod, hasCash]);

  const codeToDisplayAs = React.useMemo(() => {
    const map: Record<string, string> = {};
    apiMethods.forEach((m) => {
      map[m.value] = m.displayAs;
    });
    return map;
  }, [apiMethods]);

  const savedList = (
    savedPayments && savedPayments.length > 0 ? savedPayments : storePayments
  ) as SavedPayment[];
  useEffect(() => {
    const hasSaved = Array.isArray(savedList) && savedList.length > 0;
    if (hasSaved) return;
    form.reset({
      amount: customerAmount > 0 ? customerAmount.toLocaleString("vi-VN") : "",
    });
  }, [customerAmount, form, savedList]);

  useEffect(() => {
    const numericValue = parseCurrencyToInt(amountValue || "");
    onCustomerAmountChange?.(numericValue);
  }, [amountValue, onCustomerAmountChange]);

  useEffect(() => {
    if (!selectedPaymentMethod) {
      const hasCash = apiMethods.some((m) => m.value === "CASH");
      if (hasCash) onPaymentMethodChange("CASH");
    }
  }, [apiMethods, selectedPaymentMethod, onPaymentMethodChange]);

  usePaymentMethodShortcut(
    () => setSelectOpen((prev) => !prev),
    onOpenPaymentModal,
    savedList && savedList.length > 0
  );

  const savedSummary = (savedList || [])
    .map(
      (p) => codeToDisplayAs[p.method] || PAYMENT_LABELS[p.method] || p.method
    )
    .filter((v, idx, arr) => arr.indexOf(v) === idx)
    .join(", ");

  const savedTotal = React.useMemo(() => {
    if (!Array.isArray(savedList) || savedList.length === 0) return undefined;
    return savedList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [savedList]);

  useEffect(() => {
    if (typeof savedTotal === "number" && savedTotal >= 0) {
      form.reset({ amount: savedTotal.toLocaleString("vi-VN") });
      onCustomerAmountChange?.(savedTotal);
    }
  }, [savedTotal, form, onCustomerAmountChange]);

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Tiền khách đưa (F2)</Label>
      <Input
        ref={(el) => {
          (
            amountRef as React.MutableRefObject<HTMLInputElement | null>
          ).current = el;
          if (typeof formAmountRef === "function") formAmountRef(el);
        }}
        className="text-right h-9"
        placeholder="Nhập số tiền..."
        {...amountRegister}
      />
      <div className="mb-1">
        {savedList && savedList.length > 0 ? (
          <div className="text-sm italic text-muted-foreground">
            <span>{savedSummary}</span>
            <span className="mx-1">·</span>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="text-primary font-medium px-0 h-auto cursor-pointer align-baseline"
              onClick={onOpenPaymentModal}
            >
              Đổi hình thức thanh toán (F7)
            </Button>
          </div>
        ) : (
          <Select
            open={selectOpen}
            onOpenChange={setSelectOpen}
            value={resolvedSelectedValue}
            onValueChange={(value) => {
              if (value === "multiple") {
                onOpenPaymentModal();
                onPaymentMethodChange("CASH");
              } else {
                onPaymentMethodChange(value);
              }
            }}
          >
            <SelectTrigger className="h-9 flex items-center justify-between">
              <SelectValue
                placeholder={apiMethods[0]?.displayAs || "Chọn hình thức (F7)"}
              />
              <span className="ml-2 text-[13px] text-muted-foreground">
                Alt + X
              </span>
            </SelectTrigger>
            <SelectContent>
              {apiMethods.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.displayAs}
                </SelectItem>
              ))}
              <SelectItem value="multiple" className="border-t pt-2 mt-2">
                <div className="flex items-center gap-2">
                  <Plus className="h-4 w-4 text-blue-600" />
                  <span className="text-blue-600 font-medium">
                    Đổi hình thức thanh toán (F7)
                  </span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
