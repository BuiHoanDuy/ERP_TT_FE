"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { type Action } from "../../config/actions";
import { useShiftActions, useWithdrawModal } from "../../hooks";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { EndShiftConfirmModal } from "../modal/end-shift-confirm-modal";

export default function PosFooter() {
  const { actions, hasActiveSession } = useShiftActions();
  const router = useRouter();
  const { openModal } = useWithdrawModal();
  const [endShiftModalOpen, setEndShiftModalOpen] = useState(false);

  const handleEndShiftConfirm = () => {
    setEndShiftModalOpen(false);
    router.push("/shift/end-shift?openWithdraw=true");
  };

  const handleEndShiftCancel = () => {
    setEndShiftModalOpen(false);
  };
  const handleClick = (a: Action) => {
    if ((a as any).disabled) {
      return;
    }
    if ((a as any).comingSoon) {
      toast.warning(
        `Chức năng "${a.label}" đang phát triển, vui lòng quay lại sau!`
      );
      return;
    }
    if (a.href) {
      router.push(a.href);
      return;
    }
    if (a.key === "withdraw") {
      if (hasActiveSession) {
        setEndShiftModalOpen(true);
      } else {
        openModal();
      }
      return;
    }
    if (a.onClick) {
      a.onClick();
      return;
    }
  };
  return (
    <footer className="border-t border-blue-200 bg-blue-50/80 px-2 sm:px-3 shadow-inner backdrop-blur h-full overflow-hidden rounded-xl">
      <div className="mx-auto w-full max-w-7xl h-full">
        <div className="flex h-full flex-wrap items-stretch content-start justify-between gap-2 pt-2">
          {actions.map((a) =>
            a.external ? (
              <a
                key={a.key}
                href={a.external}
                target="_blank"
                rel="noreferrer"
                className="flex-1 min-w-[140px]"
              >
                <Button
                  variant="outline"
                  className="w-full h-10 sm:h-11 px-3 rounded-md border-blue-200 bg-white text-primary hover:bg-blue-50 text-sm font-medium"
                >
                  {a.label}
                </Button>
              </a>
            ) : (
              <div key={a.key} className="flex-1 min-w-[140px]">
                <Button
                  onClick={() => handleClick(a)}
                  variant="outline"
                  disabled={(a as any).disabled}
                  className={`w-full h-10 sm:h-11 px-3 rounded-md border-blue-200 bg-white text-primary hover:bg-blue-50 text-sm font-medium ${a.comingSoon ? "opacity-70 border-dashed" : ""} ${(a as any).disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {a.label}
                </Button>
              </div>
            )
          )}
        </div>
      </div>

      {/* End Shift Confirm Modal */}
      <EndShiftConfirmModal
        isOpen={endShiftModalOpen}
        onClose={handleEndShiftCancel}
        onConfirm={handleEndShiftConfirm}
      />
    </footer>
  );
}
