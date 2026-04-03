"use client";
import React from "react";
import CustomerSearch from "./customer/customer-search";
import DeliveryOptions from "./delivery/delivery-options";
import PaymentMethodsModal from "../payment/payment-methods-modal";
import PaymentSummarySection from "./payment/payment-summary-section";
import PaymentActions from "./payment/payment-actions";
import { usePaymentLogic } from "@/app/(pos)/hooks/payment/use-payment-logic";
import { useRedeemPointsBus } from "@/app/(pos)/hooks/bus/use-redeem-points-bus";
import { useActivePayments } from "@/app/(pos)/store/use-pos-ui-store";

export default function PosSidebar({
  resetCustomer,
}: { resetCustomer?: number } = {}) {
  const {
    customerAmount,
    setCustomerAmount,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    confirmPaymentOpen,
    setConfirmPaymentOpen,
    isDelivery,
    setIsDelivery,
    source,
    setSource,
    paymentModalOpen,
    setPaymentModalOpen,
    finalTotal,
    change,
    points,
    handlePayment,
    handleConfirmPayment,
  } = usePaymentLogic();

  const { redeemPoints } = useRedeemPointsBus();
  const savedPayments = useActivePayments();

  const handlePaymentModalSave = React.useCallback(
    (pays?: { method: string; amount: number }[]) => {
      const list = pays && pays.length > 0 ? pays : savedPayments;
      const sum = Array.isArray(list)
        ? list.reduce((s, p) => s + (Number(p.amount) || 0), 0)
        : 0;
      if (sum > 0) setCustomerAmount(sum);
      setSelectedPaymentMethod("cash");
    },
    [savedPayments, setCustomerAmount, setSelectedPaymentMethod]
  );

  return (
    <aside className="w-full lg:max-w-[355px] bg-card/50 p-2 sm:p-2 flex flex-col rounded-xl border shadow-sm h-[calc(100vh-2.9rem)] sm:h-[calc(100vh-2.9rem)] text-[13px]">
      <div className="flex-1 flex flex-col space-y-2 min-h-0">
        <div className="flex-shrink-0">
          <CustomerSearch key={resetCustomer} onRedeemPoints={redeemPoints} />
        </div>

        {/* Delivery options */}
        <div className="flex-shrink-0">
          <DeliveryOptions
            isDelivery={isDelivery}
            source={source}
            onDeliveryChange={setIsDelivery}
            onSourceChange={setSource}
          />
        </div>

        {/* Payment summary section - flexible height */}
        <div className="flex-1 min-h-0">
          <PaymentSummarySection
            customerAmount={customerAmount}
            setCustomerAmount={setCustomerAmount}
            selectedPaymentMethod={selectedPaymentMethod}
            setSelectedPaymentMethod={setSelectedPaymentMethod}
            onOpenPaymentModal={() => setPaymentModalOpen(true)}
            finalTotal={finalTotal}
            change={change}
            points={points}
            onCancelRedeem={() => {}}
          />
        </div>
      </div>

      {/* Payment actions (fixed at bottom) */}
      <div className="flex-shrink-0 pt-2 border-t bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/40">
        <PaymentActions
          onPayment={handlePayment}
          onOpenPaymentModal={() => setPaymentModalOpen(true)}
          confirmPaymentOpen={confirmPaymentOpen}
          onConfirmPayment={handleConfirmPayment}
          onCancelPayment={() => setConfirmPaymentOpen(false)}
          finalTotal={finalTotal}
          customerAmount={customerAmount}
          change={change}
          selectedPaymentMethod={selectedPaymentMethod}
        />
      </div>

      {/* Payment Methods Modal */}
      <PaymentMethodsModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        totalAmount={finalTotal}
        onSave={handlePaymentModalSave}
      />
    </aside>
  );
}
