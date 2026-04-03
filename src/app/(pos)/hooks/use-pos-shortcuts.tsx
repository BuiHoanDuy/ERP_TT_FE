"use client";

import React from "react";

export type PosShortcutAction = () => void;

export type PosShortcutKey =
  | "F1"
  | "F2"
  | "F3"
  | "F4"
  | "F5"
  | "F6"
  | "F7"
  | "F8"
  | "F9"
  | "F10"
  | "Alt+1"
  | "Alt+2"
  | "Alt+3"
  | "Alt+4"
  | "Alt+5"
  | "Alt+X"
  | "Alt+Z"
  | "F11"
  | "Tab"
  | "Home"
  | "Esc"
  | "Enter"
  | "ShiftUp"
  | "ShiftDown";

export interface PosShortcutsContextValue {
  registerAction: (key: PosShortcutKey, action: PosShortcutAction) => void;
  unregisterAction: (key: PosShortcutKey, action: PosShortcutAction) => void;
  focusTargets: {
    productSearch?: React.RefObject<HTMLInputElement>;
    customerSearch?: React.RefObject<HTMLInputElement>;
    quantityInput?: React.RefObject<HTMLInputElement>;
    amountInput?: React.RefObject<HTMLInputElement>;
  };
  setFocusTarget: (
    name: keyof PosShortcutsContextValue["focusTargets"],
    ref: React.RefObject<HTMLInputElement>
  ) => void;
}

const PosShortcutsContext =
  React.createContext<PosShortcutsContextValue | null>(null);

export function usePosShortcuts(): PosShortcutsContextValue {
  const ctx = React.useContext(PosShortcutsContext);
  if (!ctx)
    throw new Error("usePosShortcuts must be used within PosShortcutsProvider");
  return ctx;
}

function normalizeKey(e: KeyboardEvent): PosShortcutKey | null {
  // Function keys
  if (e.key.match(/^F\d+$/)) return e.key as PosShortcutKey;
  // Alt combos
  if (e.altKey) {
    if (e.key === "x" || e.key === "X") return "Alt+X";
    if (e.key === "z" || e.key === "Z") return "Alt+Z";
    if (e.key >= "1" && e.key <= "5") return ("Alt+" + e.key) as PosShortcutKey;
  }
  if (e.key === "Tab") return "Tab";
  if (e.key === "Escape") return "Esc";
  if (e.key === "Enter") return "Enter";
  if (e.key === "Home") return "Home";
  // For product grid navigation we expose two virtual keys
  if (e.shiftKey && e.key === "ArrowUp") return "ShiftUp";
  if (e.shiftKey && e.key === "ArrowDown") return "ShiftDown";
  if (e.key === "F11") return "F11";
  return null;
}

export function PosShortcutsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const actionsRef = React.useRef<Map<PosShortcutKey, Set<PosShortcutAction>>>(
    new Map()
  );
  const focusTargets = React.useRef<PosShortcutsContextValue["focusTargets"]>(
    {}
  );

  const registerAction = React.useCallback(
    (key: PosShortcutKey, action: PosShortcutAction) => {
      let set = actionsRef.current.get(key);
      if (!set) {
        set = new Set();
        actionsRef.current.set(key, set);
      }
      set.add(action);
    },
    []
  );

  const unregisterAction = React.useCallback(
    (key: PosShortcutKey, action: PosShortcutAction) => {
      const set = actionsRef.current.get(key);
      set?.delete(action);
    },
    []
  );

  const setFocusTarget = React.useCallback(
    (
      name: keyof PosShortcutsContextValue["focusTargets"],
      ref: React.RefObject<HTMLInputElement>
    ) => {
      focusTargets.current[name] = ref;
    },
    []
  );

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const key = normalizeKey(e);
      if (!key) return;

      const handledKeys: PosShortcutKey[] = [
        "F1",
        "F2",
        "F3",
        "F4",
        "F5",
        "F6",
        "F7",
        "F8",
        "F9",
        "F10",
        "Alt+1",
        "Alt+2",
        "Alt+3",
        "Alt+4",
        "Alt+5",
        "Alt+X",
        "Alt+Z",
        "F11",
      ];
      if (
        handledKeys.includes(key) ||
        key === "Esc" ||
        key === "Enter" ||
        key === "Home"
      ) {
        e.preventDefault();
      }
      if (key === "F3") {
        focusTargets.current.productSearch?.current?.focus();
        return;
      }
      if (key === "F4") {
        focusTargets.current.customerSearch?.current?.focus();
        return;
      }
      if (key === "F2") {
        focusTargets.current.amountInput?.current?.focus();
        focusTargets.current.amountInput?.current?.select?.();
        return;
      }

      const actions = actionsRef.current.get(key);
      if (!actions || actions.size === 0) return;
      actions.forEach((fn) => fn());
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const value: PosShortcutsContextValue = React.useMemo(
    () => ({
      registerAction,
      unregisterAction,
      focusTargets: focusTargets.current,
      setFocusTarget,
    }),
    [registerAction, unregisterAction, setFocusTarget]
  );
  return (
    <PosShortcutsContext.Provider value={value}>
      {children}
    </PosShortcutsContext.Provider>
  );
}

export function useRegisterShortcut(
  key: PosShortcutKey,
  action: PosShortcutAction,
  deps: React.DependencyList = []
) {
  const { registerAction, unregisterAction } = usePosShortcuts();
  React.useEffect(() => {
    registerAction(key, action);
    return () => unregisterAction(key, action);
  }, deps);
}

export function useProductSearchFocus(ref: React.RefObject<HTMLInputElement>) {
  const { setFocusTarget } = usePosShortcuts();
  React.useEffect(
    () => setFocusTarget("productSearch", ref),
    [ref, setFocusTarget]
  );
}

export function useCustomerSearchFocus(ref: React.RefObject<HTMLInputElement>) {
  const { setFocusTarget } = usePosShortcuts();
  React.useEffect(
    () => setFocusTarget("customerSearch", ref),
    [ref, setFocusTarget]
  );
}

export function useAmountInputFocus(ref?: React.RefObject<HTMLInputElement>) {
  const { setFocusTarget } = usePosShortcuts();
  const internalRef = React.useRef<HTMLInputElement>(null);
  const targetRef = ref ?? internalRef;
  React.useEffect(
    () => setFocusTarget("amountInput", targetRef),
    [targetRef, setFocusTarget]
  );
  return targetRef;
}

export function useClearAllShortcut(onClearAll: () => void, itemCount: number) {
  useRegisterShortcut(
    "Alt+4",
    () => {
      if (itemCount > 0) {
        onClearAll();
      }
    },
    [itemCount, onClearAll]
  );
}

export function usePaymentMethodShortcut(
  onToggleDropdown: () => void,
  onOpenModal: () => void,
  hasSavedPayments: boolean
) {
  useRegisterShortcut(
    "Alt+X",
    () => {
      if (!hasSavedPayments) {
        onToggleDropdown();
      } else {
        onOpenModal();
      }
    },
    [hasSavedPayments, onToggleDropdown, onOpenModal]
  );
}

export function useSwitchOrdersShortcut(
  orders: Array<{ id: string; name: string }>,
  activeOrderId: string,
  onOrderChange: (orderId: string) => void
) {
  const switchToNextOrder = () => {
    if (orders.length <= 1) return;

    const currentIndex = orders.findIndex(
      (order) => order.id === activeOrderId
    );
    const nextIndex = (currentIndex + 1) % orders.length;
    const nextOrder = orders[nextIndex];

    if (nextOrder) {
      onOrderChange(nextOrder.id);
    }
  };

  useRegisterShortcut("Alt+2", switchToNextOrder, [
    orders,
    activeOrderId,
    onOrderChange,
  ]);
}
