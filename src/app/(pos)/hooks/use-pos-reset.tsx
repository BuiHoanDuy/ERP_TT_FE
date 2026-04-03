"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";

interface PosResetContextType {
  resetOrderTabs: number;
  resetCustomer: number;
  triggerReset: () => void;
}

const PosResetContext = createContext<PosResetContextType | undefined>(
  undefined
);

export function PosResetProvider({ children }: { children: ReactNode }) {
  const [resetOrderTabs, setResetOrderTabs] = useState(0);
  const [resetCustomer, setResetCustomer] = useState(0);

  const triggerReset = () => {
    setResetOrderTabs((prev) => prev + 1);
    setResetCustomer((prev) => prev + 1);
  };

  return (
    <PosResetContext.Provider
      value={{ resetOrderTabs, resetCustomer, triggerReset }}
    >
      {children}
    </PosResetContext.Provider>
  );
}

export function usePosReset() {
  const context = useContext(PosResetContext);
  if (context === undefined) {
    throw new Error("usePosReset must be used within a PosResetProvider");
  }
  return context;
}
