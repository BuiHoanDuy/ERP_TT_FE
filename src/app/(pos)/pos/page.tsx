"use client";
import React, { useEffect } from "react";
import { PosCartTable } from "../components/cart";
import { useSearchParams } from "next/navigation";
import { useWithdrawModal } from "../hooks/use-withdraw-modal";

export default function PosPage() {
  const searchParams = useSearchParams();
  const { openModal } = useWithdrawModal();

  useEffect(() => {
    document.title = "PHF_POS";
  }, []);

  useEffect(() => {
    const shouldOpenWithdraw = searchParams.get("openWithdraw") === "true";
    if (shouldOpenWithdraw) {
      setTimeout(() => {
        openModal();
      }, 500);
    }
  }, [searchParams, openModal]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 min-h-0">
        <PosCartTable />
      </div>
    </div>
  );
}
