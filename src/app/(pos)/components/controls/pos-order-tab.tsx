"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { X as IconX, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { usePosCart } from "@/app/(pos)/hooks";
import {
  setGlobalCustomerId,
  getGlobalCustomerId,
  dispatchCustomerAmountChanged,
} from "@/app/(pos)/utils/payment-helpers";
import { useRedeemPointsBus } from "@/app/(pos)/hooks/bus/use-redeem-points-bus";
import { usePosUiStore } from "@/app/(pos)/store/use-pos-ui-store";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useSwitchOrdersShortcut } from "@/app/(pos)/hooks/use-pos-shortcuts";
import { Order, OrderData } from "@/app/(pos)/types";

export default function PosOrderTab() {
  const { state, dispatch } = usePosCart();
  const { cancelRedeem } = useRedeemPointsBus();
  const createOrderSession = usePosUiStore((s) => s.createOrder);
  const setActiveOrderStore = usePosUiStore((s) => s.setActiveOrder);
  const [orders, setOrders] = useState<Order[]>([{ id: "1", name: "Đơn 1" }]);
  const [activeOrderId, setActiveOrderId] = useState("1");
  const [orderData, setOrderData] = useState<Record<string, OrderData>>({
    "1": { cartItems: [], orderDiscount: 0 },
  });
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState<{
    isOpen: boolean;
    orderId: string;
    orderName: string;
  }>({ isOpen: false, orderId: "", orderName: "" });

  const addNewOrder = () => {
    const newOrderNumber =
      Math.max(0, ...orders.map((o) => Number(o.id) || 0)) + 1;
    const newOrder: Order = {
      id: newOrderNumber.toString(),
      name: `Đơn ${newOrderNumber}`,
    };

    setOrderData((prev) => ({
      ...prev,
      [activeOrderId]: {
        cartItems: [...state.items],
        orderDiscount: state.orderDiscount,
        customerInfo: { id: getGlobalCustomerId() },
        paymentInfo: undefined,
      },
    }));

    setOrderData((prev) => ({
      ...prev,
      [newOrder.id]: { cartItems: [], orderDiscount: 0 },
    }));

    setOrders([...orders, newOrder]);
    setActiveOrderId(newOrder.id);
    createOrderSession(newOrder.id);
    setActiveOrderStore(newOrder.id);
    setTimeout(() => {
      const el = tabRefs.current[newOrder.id];
      el?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }, 0);

    dispatch({ type: "CLEAR_CART" });
    setGlobalCustomerId(undefined);
    cancelRedeem();
    dispatchCustomerAmountChanged(0);
  };

  const handleRemoveOrderClick = (orderId: string, orderName: string) => {
    if (orders.length <= 1) return;

    setConfirmDeleteOrder({
      isOpen: true,
      orderId,
      orderName,
    });
  };

  const confirmRemoveOrder = () => {
    const { orderId } = confirmDeleteOrder;

    if (orders.length > 1) {
      const newOrders = orders.filter((order) => order.id !== orderId);

      setOrders(newOrders);

      setOrderData((prev) => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });

      if (activeOrderId === orderId) {
        const fallbackId = newOrders[0]?.id || "";
        setActiveOrderId(fallbackId);
        setActiveOrderStore(fallbackId);

        dispatch({ type: "CLEAR_CART" });

        const remainingOrderData = orderData[fallbackId];
        if (remainingOrderData && remainingOrderData.cartItems.length > 0) {
          setTimeout(() => {
            remainingOrderData.cartItems.forEach((item) => {
              dispatch({ type: "ADD_ITEM", payload: item });
            });
            dispatch({
              type: "SET_ORDER_DISCOUNT",
              payload: remainingOrderData.orderDiscount,
            });
          }, 0);
        } else {
          setGlobalCustomerId(undefined);
        }
      }
    }

    setConfirmDeleteOrder({ isOpen: false, orderId: "", orderName: "" });
  };

  const cancelRemoveOrder = () => {
    setConfirmDeleteOrder({ isOpen: false, orderId: "", orderName: "" });
  };

  const handleOrderChange = (orderId: string) => {
    if (orderId === activeOrderId) return;

    setOrderData((prev) => ({
      ...prev,
      [activeOrderId]: {
        cartItems: [...state.items],
        orderDiscount: state.orderDiscount,
        customerInfo: { id: getGlobalCustomerId() },
        paymentInfo: undefined,
      },
    }));

    setActiveOrderId(orderId);
    setActiveOrderStore(orderId);

    dispatch({ type: "CLEAR_CART" });

    const targetOrderData = orderData[orderId];
    if (targetOrderData) {
      if (targetOrderData.customerInfo?.id) {
        setGlobalCustomerId(targetOrderData.customerInfo.id);
      } else {
        setGlobalCustomerId(undefined);
      }

      if (targetOrderData.cartItems.length > 0) {
        setTimeout(() => {
          targetOrderData.cartItems.forEach((item) => {
            dispatch({ type: "ADD_ITEM", payload: item });
          });
          dispatch({
            type: "SET_ORDER_DISCOUNT",
            payload: targetOrderData.orderDiscount,
          });
        }, 0);
      }
    } else {
      setGlobalCustomerId(undefined);
    }
  };

  useSwitchOrdersShortcut(orders, activeOrderId, handleOrderChange);

  // Refs to support scrollIntoView for tabs
  const tabsContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [showArrows, setShowArrows] = useState(false);

  useEffect(() => {
    const updateOverflow = () => {
      const el = tabsContainerRef.current;
      if (!el) return;
      setShowArrows(el.scrollWidth > el.clientWidth + 2);
    };
    updateOverflow();
    window.addEventListener("resize", updateOverflow);
    return () => window.removeEventListener("resize", updateOverflow);
  }, []);

  useEffect(() => {
    const el = tabsContainerRef.current;
    if (!el) return;
    setShowArrows(el.scrollWidth > el.clientWidth + 2);
  }, [orders.length]);

  return (
    <div className="flex items-center gap-2">
      {showArrows && (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 bg-white hover:bg-white/90 text-primary rounded"
          onClick={() => {
            const idx = orders.findIndex((o) => o.id === activeOrderId);
            if (idx > 0) {
              handleOrderChange(orders[idx - 1].id);
              const el = tabRefs.current[orders[idx - 1].id];
              el?.scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "nearest",
              });
            }
          }}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      )}

      <div
        ref={tabsContainerRef}
        className="flex items-center gap-2 overflow-x-auto max-w-[100px] sm:max-w-[240px] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {orders.map((order) => {
          const isActive = activeOrderId === order.id;
          return (
            <div
              key={order.id}
              className={`${
                isActive
                  ? "bg-green-700 text-white border-green-600 shadow-sm"
                  : "bg-white text-gray-800 border-gray-200 hover:border-gray-300"
              } flex items-center overflow-hidden rounded-full border flex-shrink-0 transition-colors`}
              ref={(el) => (tabRefs.current[order.id] = el)}
              aria-selected={isActive}
            >
              <div
                className={`h-8 px-3 text-sm font-medium flex items-center cursor-pointer ${
                  isActive ? "text-white" : "text-gray-800"
                }`}
                onClick={() => handleOrderChange(order.id)}
              >
                {order.name}
              </div>
              {orders.length > 1 && (
                <button
                  className={`grid h-8 w-8 place-items-center rounded-full transition-colors cursor-pointer ${
                    isActive
                      ? "text-white/90 hover:text-white hover:bg-white/10"
                      : "text-gray-500 hover:text-red-600 hover:bg-red-50"
                  }`}
                  onClick={() => handleRemoveOrderClick(order.id, order.name)}
                  aria-label={`Đóng ${order.name}`}
                >
                  <IconX className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Next */}
      {showArrows && (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 bg-white hover:bg-white/90 text-primary rounded"
          onClick={() => {
            const idx = orders.findIndex((o) => o.id === activeOrderId);
            if (idx < orders.length - 1) {
              handleOrderChange(orders[idx + 1].id);
              const el = tabRefs.current[orders[idx + 1].id];
              el?.scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "nearest",
              });
            }
          }}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      )}

      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 bg-white hover:bg-white/90 text-primary rounded"
        onClick={addNewOrder}
      >
        <Plus className="h-4 w-4" />
      </Button>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmDeleteOrder.isOpen}
        title={`Đóng ${confirmDeleteOrder.orderName.toLowerCase()}`}
        description={
          <div className="space-y-2">
            <p>Hệ thống sẽ không lưu lại thông tin của đơn hàng này.</p>
            <p>Bạn có chắc chắn đóng đơn hàng này không?</p>
          </div>
        }
        onConfirm={confirmRemoveOrder}
        onCancel={cancelRemoveOrder}
        confirmLabel="Đồng ý"
        cancelLabel="Thoát"
      />
    </div>
  );
}
