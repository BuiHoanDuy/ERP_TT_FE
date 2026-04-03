"use client";

import React, { useEffect, useState } from "react";
import {
  CollapsibleSection,
  CashTable,
  ShiftInfoCard,
  ActionButtons,
} from "@/app/(pos)/components";
import { useShiftData } from "@/app/(pos)/hooks";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/app/(pos)/utils";
import { useRouter } from "next/navigation";

export default function StartShiftPage() {
  const router = useRouter();
  useEffect(() => {
    document.title = "Bắt đầu ca làm việc";
  }, []);

  const {
    denominations,
    currentShiftNote,
    isCashCountConfirmed,
    updateDenominationQuantity,
    updateDenominationNote,
    setCurrentShiftNote,
    calculateTotal,
    getShiftData,
    confirmCashCount,
    editCashCount,
    confirmStartShift,
    cancelStartShift,
  } = useShiftData();

  const shiftData = getShiftData();
  const totalAmount = calculateTotal();
  const difference =
    totalAmount - (shiftData.previousShift.cash.totalAmount || 0);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const handleOpenConfirm = () => setConfirmOpen(true);
  const handleConfirmStart = async () => {
    setConfirmOpen(false);
    const ok = await confirmStartShift();
    if (ok) {
      router.push("/pos");
    }
  };

  const handleConfirmCash = () => {
    confirmCashCount();
  };

  const handleEditCash = () => {
    editCashCount();
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto p-4">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            BẮT ĐẦU CA LÀM VIỆC
          </h1>
          <div className="w-full h-px bg-gray-300 mt-4"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 flex flex-col">
            <CollapsibleSection
              title="KIỂM KÊ THỰC TẾ CUỐI CA TRƯỚC"
              className="h-full"
            >
              <CashTable
                denominations={denominations}
                onQuantityChange={updateDenominationQuantity}
                onNoteChange={updateDenominationNote}
                onConfirm={handleConfirmCash}
                onEdit={handleEditCash}
                isEditable={!isCashCountConfirmed}
                showActions={true}
                isConfirmed={isCashCountConfirmed}
              />
            </CollapsibleSection>
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <ShiftInfoCard
              title="THÔNG TIN NGƯỜI NHẬN CA TRƯỚC"
              shiftInfo={shiftData.previousShift.info}
              showCashInfo={true}
              showNote={true}
              cashInfo={shiftData.previousShift.cash}
              note={shiftData.previousShift.note}
              isEditable={false}
              className="h-full"
            />
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <ShiftInfoCard
              title="THÔNG TIN NGƯỜI NHẬN CA"
              shiftInfo={shiftData.currentShift.info}
              showCashInfo={true}
              showNote={true}
              cashInfo={shiftData.currentShift.cash}
              note={currentShiftNote}
              onNoteChange={setCurrentShiftNote}
              isEditable={true}
              difference={difference}
              className="h-full"
            />
          </div>
        </div>

        <ActionButtons
          onCancel={() => {
            cancelStartShift();
            router.push("/pos");
          }}
          onConfirm={handleOpenConfirm}
          className="mt-8"
          isConfirmDisabled={!isCashCountConfirmed}
        />

        <Modal
          title="Thông báo"
          description="Xác nhận bắt đầu ca"
          isOpen={confirmOpen}
          onClose={() => setConfirmOpen(false)}
        >
          <div className="text-center space-y-3 py-2">
            <div>
              Bạn sẽ bắt đầu ca làm việc mới với{" "}
              <span className="font-semibold">
                {formatCurrency(totalAmount)}
              </span>{" "}
              VND trong két.
            </div>
            {difference !== 0 && (
              <div>
                Chênh lệch{" "}
                <span
                  className={`${difference < 0 ? "text-red-600" : "text-green-600"}`}
                >
                  <span className="font-semibold">
                    {difference < 0
                      ? `- ${formatCurrency(Math.abs(difference))}`
                      : formatCurrency(difference)}
                  </span>{" "}
                  VND
                </span>{" "}
                với hệ thống
              </div>
            )}
            {shiftData.currentShift?.note && (
              <div>Ghi chú: {shiftData.currentShift.note}</div>
            )}
          </div>
          <div className="mt-4 flex justify-center gap-3">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Quay lại
            </Button>
            <Button onClick={handleConfirmStart}>Xác nhận</Button>
          </div>
        </Modal>
      </div>
    </div>
  );
}
