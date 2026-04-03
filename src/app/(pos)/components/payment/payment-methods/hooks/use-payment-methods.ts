import { useState, useMemo } from "react";

export interface PaymentEntry {
  id: string;
  method: string;
  amount: number;
}

export function usePaymentMethods() {
  const [selectedMethod, setSelectedMethod] = useState("cash");
  const [payments, setPayments] = useState<PaymentEntry[]>([]);
  const [newPaymentAmount, setNewPaymentAmount] = useState("");

  const totalPaid = useMemo(() => {
    return payments.reduce((sum, payment) => sum + payment.amount, 0);
  }, [payments]);

  const addPayment = (amount: number = 0) => {
    if (amount > 0) {
      const newPayment: PaymentEntry = {
        id: Date.now().toString(),
        method: selectedMethod,
        amount: amount,
      };
      setPayments((prev) => [...prev, newPayment]);
      setNewPaymentAmount("");
    }
  };

  const handleAddPayment = () => {
    const amount = parseFloat(newPaymentAmount);
    if (amount > 0) {
      addPayment(amount);
    }
  };

  const updatePayment = (id: string, updates: Partial<PaymentEntry>) => {
    setPayments((prev) =>
      prev.map((payment) =>
        payment.id === id ? { ...payment, ...updates } : payment
      )
    );
  };

  const removePayment = (id: string) => {
    setPayments((prev) => prev.filter((payment) => payment.id !== id));
  };

  const clearPayments = () => {
    setPayments([]);
    setNewPaymentAmount("");
    setSelectedMethod("cash");
  };

  return {
    selectedMethod,
    setSelectedMethod,
    payments,
    newPaymentAmount,
    setNewPaymentAmount,
    totalPaid,
    addPayment,
    handleAddPayment,
    updatePayment,
    removePayment,
    clearPayments,
  };
}
