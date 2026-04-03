"use client";

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMemo, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCustomerId } from "@/app/(pos)/hooks/payment/use-customer-id";
import { useGetCustomerByIdQuery } from "@/store/features/customer/customerApi";
import {
  useSetPayments,
  useActivePayments,
} from "@/app/(pos)/store/use-pos-ui-store";
import {
  Wallet,
  CreditCard,
  Building2,
  Trash2,
  User,
  Phone,
  Receipt,
  CheckCircle,
  AlertCircle,
  Smartphone,
  HandCoins,
} from "lucide-react";
import { parseCurrencyToInt } from "@/app/(pos)/utils/payment-helpers";

import { useGetPayTypeQuery } from "@/store/features/code/codeApi";

const METHOD_ICON_META: Record<string, { icon: any; color: string }> = {
  Cash: { icon: Wallet, color: "bg-orange-500" },
  Transfer: { icon: Building2, color: "bg-blue-500" },
  Card: { icon: CreditCard, color: "bg-green-500" },
  TransferMore: { icon: Building2, color: "bg-purple-500" },
  GrabMart: { icon: Smartphone, color: "bg-pink-500" },
};

function mapApiCodeToInternalId(code: string): string {
  const c = (code || "").toUpperCase();
  if (c === "CASH") return "Cash";
  if (c === "CARD") return "Card";
  if (c === "TRANS") return "Transfer";
  if (c === "COMP_TRANS") return "TransferMore";
  if (c === "MART") return "GrabMart";
  return "Cash";
}

type PaymentEntry = { method: string; amount: number };

interface PaymentMethodsModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerName?: string;
  customerPhone?: string;
  totalAmount: number;
  onSave: (payments: PaymentEntry[]) => void;
}

export default function PaymentMethodsModal({
  isOpen,
  onClose,
  customerName,
  customerPhone,
  totalAmount,
  onSave,
}: PaymentMethodsModalProps) {
  const { getGlobalCustomerId } = useCustomerId();
  const currentCustomerId = getGlobalCustomerId();
  const { data: customerRes } = useGetCustomerByIdQuery(
    currentCustomerId as any,
    { skip: !currentCustomerId }
  );
  const setOrderPayments = useSetPayments();
  const savedPayments = useActivePayments();
  const [selectedMethod, setSelectedMethod] = useState("Cash");
  const { data: payTypesRes } = useGetPayTypeQuery();
  const form = useForm<{ amount: string }>({
    defaultValues: { amount: "" },
    mode: "onChange",
  });
  const [payments, setPayments] = useState<PaymentEntry[]>([]);
  const amountInputRefs = React.useRef<Record<string, HTMLInputElement | null>>(
    {}
  );
  const lastEditedMethodRef = React.useRef<string | null>(null);

  const focusAmountInput = React.useCallback((methodId: string) => {
    setTimeout(() => {
      const el = amountInputRefs.current[methodId];
      if (el) {
        el.focus();
        el.select();
      }
    }, 0);
  }, []);

  const methodsList = useMemo(() => {
    return Array.isArray(payTypesRes?.data)
      ? payTypesRes?.data.map((m: any) => {
          const internal = mapApiCodeToInternalId(m.Code);
          const meta = METHOD_ICON_META[internal] || METHOD_ICON_META["Cash"];
          return {
            id: String(m.Code),
            displayAs: m.DisplayAs || m.Value || m.Code,
            internal,
            ...meta,
          };
        })
      : [];
  }, [payTypesRes]);

  const cashMethodId = useMemo(() => {
    const cash = methodsList.find((m) => m.internal === "Cash");
    return cash?.id || "CASH";
  }, [methodsList]);

  const getMethodLabel = React.useCallback(
    (methodId: string) =>
      methodsList.find((m) => m.id === methodId)?.displayAs || methodId,
    [methodsList]
  );

  const cycleToNextMethod = React.useCallback(() => {
    if (!methodsList.length) return;
    const idx = methodsList.findIndex((m) => m.id === selectedMethod);
    const next = methodsList[(idx + 1) % methodsList.length];
    setSelectedMethod(next.id);
    const exists = payments.find((p) => p.method === next.id);
    if (exists) {
      form.reset({ amount: String(exists.amount) });
    } else {
      form.reset({ amount: "" });
    }
    focusAmountInput(next.id);
  }, [selectedMethod, payments, form, focusAmountInput, methodsList]);

  useEffect(() => {
    if (!isOpen) {
      form.reset({ amount: "" });
      setSelectedMethod(cashMethodId);
      setPayments([]);
    }
  }, [isOpen, cashMethodId]);

  useEffect(() => {
    if (!isOpen) return;

    if (Array.isArray(savedPayments) && savedPayments.length > 0) {
      setPayments(savedPayments as any);
      const first = savedPayments[0];
      setSelectedMethod(first.method);
      form.reset({ amount: String(first.amount ?? "") });
      return;
    }

    if (methodsList.length > 0) {
      const defaultId = cashMethodId;
      setSelectedMethod(defaultId);
      form.reset({ amount: String(totalAmount || "") });
      setPayments([{ method: defaultId, amount: totalAmount }]);
    }
  }, [isOpen, totalAmount, savedPayments, form, methodsList, cashMethodId]);

  useEffect(() => {
    if (!isOpen || payments.length === 0) return;
    if (lastEditedMethodRef.current === cashMethodId) return;
    const nonCash = payments.filter((p) => p.method !== cashMethodId);
    const sumNonCash = nonCash.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const desiredCash = Math.max(totalAmount - sumNonCash, 0);
    setPayments((prev) => {
      const hasCash = prev.some((p) => p.method === cashMethodId);
      if (!hasCash) {
        return [...prev, { method: cashMethodId, amount: desiredCash }];
      }
      return prev.map((p) =>
        p.method === cashMethodId ? { ...p, amount: desiredCash } : p
      );
    });
  }, [
    isOpen,
    payments.map((p) => `${p.method}:${p.amount}`).join("|"),
    cashMethodId,
    totalAmount,
  ]);

  const totalPaid = useMemo(
    () => payments.reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );
  const change = totalPaid - totalAmount;
  const canSave = totalAmount > 0 && totalPaid >= totalAmount;
  const isOverpaid = totalPaid > totalAmount;

  const getFinalizedPayments = React.useCallback((): PaymentEntry[] => {
    const amountStr = form.getValues("amount") || "";
    const amount = Number(amountStr);
    const hasValidAmount = !isNaN(amount) && amount > 0;

    const index = payments.findIndex((p) => p.method === selectedMethod);
    if (index >= 0) {
      if (hasValidAmount && payments[index]?.amount !== amount) {
        const next = [...payments];
        next[index] = { ...next[index], amount };
        return next;
      }
      return payments;
    }

    if (hasValidAmount) {
      return [...payments, { method: selectedMethod, amount }];
    }
    return payments;
  }, [payments, selectedMethod, form]);

  const savePayments = React.useCallback(() => {
    const finalized = getFinalizedPayments();
    const sumNonCash = finalized
      .filter((p) => p.method !== cashMethodId)
      .reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const desiredCash = Math.max(totalAmount - sumNonCash, 0);
    const cashIdx = finalized.findIndex((p) => p.method === cashMethodId);
    if (cashIdx >= 0) {
      finalized[cashIdx] = { ...finalized[cashIdx], amount: desiredCash };
    } else {
      finalized.push({ method: cashMethodId, amount: desiredCash });
    }

    setOrderPayments(finalized);
    onSave?.(finalized);
    toast.success("Lưu hình thức thanh toán thành công");
    onClose();
  }, [
    getFinalizedPayments,
    setOrderPayments,
    onSave,
    onClose,
    totalAmount,
    cashMethodId,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F7") {
        e.preventDefault();
        if (canSave) savePayments();
        return;
      }
      if (e.key === " " || e.code === "Space") {
        const target = e.target as HTMLElement | null;
        const tag = (target?.tagName || "").toUpperCase();
        const isTyping =
          tag === "INPUT" || tag === "TEXTAREA" || !!target?.isContentEditable;
        if (isTyping) return;
        e.preventDefault();
        cycleToNextMethod();
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        handleAddPayment();
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    isOpen,
    canSave,
    selectedMethod,
    payments,
    form,
    savePayments,
    focusAmountInput,
  ]);

  const handleSelectMethod = (methodId: string) => {
    const exists = payments.find((p) => p.method === methodId);

    if (selectedMethod === methodId) {
      if (exists) {
        setPayments((prev) => prev.filter((p) => p.method !== methodId));
      }
      setSelectedMethod("");
      form.reset({ amount: "" });
      return;
    }

    setSelectedMethod(methodId);

    if (exists) {
      form.reset({ amount: String(exists.amount ?? "") });
      focusAmountInput(methodId);
      return;
    }

    const defaultAmount = 0;
    setPayments((prev) => {
      const index = prev.findIndex((p) => p.method === methodId);
      if (index >= 0) {
        const next = [...prev];
        next[index] = { ...next[index], amount: defaultAmount };
        return next;
      }
      return [...prev, { method: methodId, amount: defaultAmount }];
    });

    form.reset({ amount: String(defaultAmount) });
    focusAmountInput(methodId);
  };

  const updatePaymentAmount = (index: number, value: string) => {
    const raw = Number(value || 0);
    const safe = isNaN(raw) ? 0 : Math.max(raw, 0);
    setPayments((prev) => {
      const next = [...prev];
      const target = next[index];
      const isCash = target.method === cashMethodId;
      lastEditedMethodRef.current = target.method;

      if (!isCash) {
        next[index] = { ...target, amount: safe };

        const newSumNonCash = next
          .filter((p) => p.method !== cashMethodId)
          .reduce((s, p) => s + (Number(p.amount) || 0), 0);
        const newCash = Math.max(totalAmount - newSumNonCash, 0);
        const cashIdx = next.findIndex((p) => p.method === cashMethodId);
        if (cashIdx >= 0) {
          next[cashIdx] = { ...next[cashIdx], amount: newCash };
        } else {
          next.push({ method: cashMethodId, amount: newCash });
        }
        return next;
      }

      const others = next.filter((_, i) => i !== index);
      const nonCashOthers = others.filter((p) => p.method !== cashMethodId);

      const desiredCash = Math.max(0, safe);

      if (nonCashOthers.length === 0) {
        next[index] = { ...target, amount: desiredCash };
        return next;
      }

      const sumNonCash = nonCashOthers.reduce(
        (s, p) => s + (Number(p.amount) || 0),
        0
      );
      const remainingForNonCash = totalAmount - desiredCash;

      const firstNonCashIdx = next.findIndex((p) => p.method !== cashMethodId);
      const sumOtherNonCashExcludingFirst =
        sumNonCash - (Number(next[firstNonCashIdx]?.amount) || 0);
      const neededForFirst = Math.max(
        remainingForNonCash - sumOtherNonCashExcludingFirst,
        0
      );

      next[index] = { ...target, amount: desiredCash };
      if (firstNonCashIdx >= 0 && neededForFirst > 0) {
        next[firstNonCashIdx] = {
          ...next[firstNonCashIdx],
          amount: neededForFirst,
        };
      }

      return next;
    });
  };

  const handleAddPayment = () => {
    const amountStr = form.getValues("amount") || "";
    const amount = Number(amountStr);
    setPayments((prev) => {
      const index = prev.findIndex((p) => p.method === selectedMethod);
      if (index >= 0) {
        if (!amount || amount <= 0) return prev;
        const next = [...prev];
        next[index] = { ...next[index], amount };
        focusAmountInput(selectedMethod);
        return next;
      }
      const safeAmount = isNaN(amount) || amount < 0 ? 0 : amount;
      const next = [...prev, { method: selectedMethod, amount: safeAmount }];
      focusAmountInput(selectedMethod);
      return next;
    });
    form.reset({ amount: "" });
  };

  const removePayment = (index: number) => {
    setPayments((prev) => {
      const removed = prev[index];
      const newPayments = prev.filter((_, i) => i !== index);
      const sumNonCash = newPayments
        .filter((p) => p.method !== cashMethodId)
        .reduce((s, p) => s + (Number(p.amount) || 0), 0);
      const desiredCash = Math.max(totalAmount - sumNonCash, 0);

      const cashIdx = newPayments.findIndex((p) => p.method === cashMethodId);
      if (cashIdx >= 0) {
        newPayments[cashIdx] = { ...newPayments[cashIdx], amount: desiredCash };
      } else {
        newPayments.push({ method: cashMethodId, amount: desiredCash });
      }

      if (newPayments.length === 0) {
        setSelectedMethod(cashMethodId);
      } else if (removed?.method === selectedMethod) {
        setSelectedMethod(cashMethodId);
      }
      return newPayments;
    });
  };

  const handleSave = () => {
    if (!canSave) return;
    savePayments();
  };

  const resolvedName = customerName || customerRes?.data?.name || "Khách lẻ";
  const resolvedPhone = customerPhone || customerRes?.data?.phoneNumber || "";

  return (
    <Modal
      title=""
      description=""
      isOpen={isOpen}
      onClose={onClose}
      className="w-[930px] max-w-[95vw] max-h-[85vh] overflow-y-auto"
    >
      <div className="w-full space-y-3 -mt-2">
        <div className="flex items-center gap-2">
          <HandCoins className="h-8 w-8 text-primary" />
          <h2 className="text-lg font-semibold text-gray-900">
            Thanh toán nhiều hình thức
          </h2>
        </div>

        <div className="bg-primary/10 border-l-4 border-l-primary p-2 rounded-r-lg">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary text-white">
              <User className="h-3.5 w-3.5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900 text-base">
                  {resolvedName}
                </span>
                {resolvedPhone && (
                  <Badge
                    variant="secondary"
                    className="text-[12px] px-2 py-0.5 bg-primary/10 text-primary"
                  >
                    <Phone className="h-4 w-4 mr-1" />
                    {resolvedPhone}
                  </Badge>
                )}
              </div>
              <div className="text-sm text-gray-600">
                Cần thanh toán:{" "}
                <span className="font-bold text-red-600">
                  {totalAmount.toLocaleString("vi-VN")} ₫
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-1.5">
            <Receipt className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">
              Hình thức thanh toán
            </span>
          </div>
          <div className="flex gap-2.5 flex-wrap">
            {methodsList.map((method) => {
              const Icon = method.icon;
              const isSelected = selectedMethod === method.id;
              const isUsed = payments.some((p) => p.method === method.id);

              return (
                <Button
                  key={method.id}
                  variant={isSelected ? "default" : "outline"}
                  className={`h-8 px-2 rounded-lg flex items-center gap-2 text-[12px] whitespace-nowrap ${
                    isSelected
                      ? "bg-primary hover:bg-primary/90 text-white border-primary"
                      : "bg-white border-gray-200"
                  }`}
                  onClick={() => handleSelectMethod(method.id)}
                  title={method.displayAs}
                >
                  <Icon className="h-3 w-3" />
                  <span className={isUsed ? "font-semibold" : ""}>
                    {method.displayAs}
                  </span>
                  {isSelected && <CheckCircle className="h-3 w-3 ml-1" />}
                  {!isSelected && isUsed && (
                    <CheckCircle className="h-3 w-3 ml-1 text-primary" />
                  )}
                </Button>
              );
            })}
          </div>
          <div className="pt-2 pb-1">
            <div className="text-center text-xs italic text-muted-foreground leading-relaxed">
              Sử dụng phím cách (Space) để chuyển hình thức thanh toán
            </div>
            <div className="text-center text-xs italic text-muted-foreground leading-relaxed">
              Nhấn Enter để chọn/ghi số tiền cho hình thức hiện tại
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-1.5">
            <Receipt className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">
              Danh sách thanh toán
            </span>
          </div>
          <div className="space-y-2 border rounded-lg p-3">
            {payments.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                <Receipt className="h-7 w-7 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">Chưa có khoản thanh toán nào</p>
              </div>
            ) : (
              payments.map((payment, index) => {
                const internalId = mapApiCodeToInternalId(payment.method);
                const iconMeta =
                  METHOD_ICON_META[internalId] || METHOD_ICON_META["Cash"];
                const Icon = iconMeta.icon;

                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded border"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex items-center justify-center w-6 h-6 rounded-full ${iconMeta.color} text-white`}
                      >
                        <Icon className="h-3 w-3" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 text-xs">
                          {getMethodLabel(payment.method)}
                        </div>
                        <div className="text-xs text-gray-500">
                          #{index + 1}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="text"
                        inputMode="numeric"
                        className="h-8 w-28"
                        value={Number(payment.amount ?? 0).toLocaleString(
                          "vi-VN"
                        )}
                        onChange={(e) =>
                          updatePaymentAmount(
                            index,
                            String(parseCurrencyToInt(e.target.value))
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            cycleToNextMethod();
                          }
                        }}
                        onFocus={(e) => (e.target as HTMLInputElement).select()}
                        ref={(el) => {
                          amountInputRefs.current[payment.method] = el;
                        }}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removePayment(index)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 h-6 w-6 p-0 rounded-full"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div
          className={`border-l-4 p-3 rounded-r-lg ${isOverpaid ? "border-l-primary bg-primary/10" : "border-l-orange-500 bg-orange-50"}`}
        >
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">
                Đã nhận:
              </span>
              <span className="text-base font-bold text-gray-900">
                {totalPaid.toLocaleString("vi-VN")} ₫
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">
                Tiền thừa:
              </span>
              <div className="flex items-center gap-1">
                {isOverpaid ? (
                  <CheckCircle className="h-4 w-4 text-primary" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                )}
                <span
                  className={`text-base font-bold ${isOverpaid ? "text-primary" : "text-orange-600"}`}
                >
                  {Math.max(change, 0).toLocaleString("vi-VN")} ₫
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-3">
          <Button
            variant="outline"
            className="flex-1 h-9 text-sm"
            onClick={onClose}
          >
            Thoát
          </Button>
          <Button
            className={`flex-1 h-9 text-sm ${
              canSave
                ? "bg-primary text-white"
                : "bg-gray-400 cursor-not-allowed text-gray-600"
            }`}
            onClick={handleSave}
            disabled={!canSave}
          >
            {canSave ? "Lưu (F7)" : "Chưa Đủ Tiền"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
