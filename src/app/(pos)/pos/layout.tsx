"use client";
import React from "react";
import { PosHeader, PosSidebar, PosFooter } from "../components";
import { PosCartProvider } from "../hooks";
import { PosResetProvider, usePosReset } from "../hooks/use-pos-reset";
import { WithdrawModalProvider } from "../hooks/use-withdraw-modal";
import { WithdrawModal } from "../components/withdraw/withdraw-modal";
import { PosShortcutsProvider } from "../hooks/use-pos-shortcuts";

function PosLayoutContent({ children }: { children: React.ReactNode }) {
  const { resetOrderTabs, resetCustomer } = usePosReset();

  return (
    <WithdrawModalProvider>
      <PosShortcutsProvider>
        <div className="flex min-h-screen w-full flex-col bg-background text-foreground overflow-hidden">
          <PosHeader resetOrderTabs={resetOrderTabs} />
          <div className="flex w-full flex-1 min-h-0 gap-1 px-1 py-0 sm:gap-1 sm:px-2 sm:py-0">
            <div className="flex-1 min-w-0 min-h-0 flex flex-col">
              <div className="flex-1 min-h-0 rounded-xl border bg-card/50">
                {children}
              </div>
              <div className="mt-2 mb-2 shrink-0 h-24 sm:h-28 overflow-hidden">
                <PosFooter />
              </div>
            </div>

            <div className="w-full lg:max-w-[360px] flex-shrink-0">
              <PosSidebar resetCustomer={resetCustomer} />
            </div>
          </div>
          <WithdrawModal />
        </div>
      </PosShortcutsProvider>
    </WithdrawModalProvider>
  );
}

export default function PosLayout({ children }: { children: React.ReactNode }) {
  return (
    <PosCartProvider>
      <PosResetProvider>
        <PosLayoutContent>{children}</PosLayoutContent>
      </PosResetProvider>
    </PosCartProvider>
  );
}
