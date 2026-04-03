"use client";
import React from "react";
import { PosLeftControls, PosRightControls } from "../controls";

export default function PosHeader({
  resetOrderTabs,
}: { resetOrderTabs?: number } = {}) {
  return (
    <header className="w-full bg-primary text-white sticky top-0 z-40 h-10 sm:h-11">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-2 px-2 py-1 sm:gap-3 sm:px-4">
        <PosLeftControls resetOrderTabs={resetOrderTabs} />
        <PosRightControls />
      </div>
    </header>
  );
}
