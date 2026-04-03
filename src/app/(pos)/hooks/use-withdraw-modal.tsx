"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface WithdrawModalContextType {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const WithdrawModalContext = createContext<
  WithdrawModalContextType | undefined
>(undefined);

export function WithdrawModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return (
    <WithdrawModalContext.Provider value={{ isOpen, openModal, closeModal }}>
      {children}
    </WithdrawModalContext.Provider>
  );
}

export function useWithdrawModal() {
  const context = useContext(WithdrawModalContext);
  if (context === undefined) {
    throw new Error(
      "useWithdrawModal must be used within a WithdrawModalProvider"
    );
  }
  return context;
}
