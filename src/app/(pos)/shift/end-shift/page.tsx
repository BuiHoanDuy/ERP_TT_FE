"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CollapsibleSection } from "../../components/shift/collapsible-section";
import { CashTable } from "../../components/shift/cash-table";
import { ShiftInfoCard } from "../../components/shift/shift-info-card";
import { ActionButtons } from "../../components/shift/action-button";
import { RevenueCard } from "../../components/shift/revenue-card";
import { useEndShiftData } from "../../hooks";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/app/(pos)/utils";
import { useRouter, useSearchParams } from "next/navigation";

export default function EndShiftRoutePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  useEffect(() => {
    document.title = "Kết thúc ca làm việc";
  }, []);

  const {
    denominations,
    note,
    updateDenominationQuantity,
    updateDenominationNote,
    setNote,
    getEndShiftData,
    confirmEndShift,
    cancelEndShift,
  } = useEndShiftData();

  const data = getEndShiftData();
  const totalActualCash = data.cashInventory.totalAmount;
  const cashDifference = useMemo(() => data.reconciliation.difference, [data]);

  const handleConfirmCash = () => {};

  const handleEditCash = () => {};

  const [confirmOpen, setConfirmOpen] = useState(false);
  const handleOpenConfirm = () => setConfirmOpen(true);
  const handleConfirmEnd = async () => {
    setConfirmOpen(false);
    const ok = await confirmEndShift();
    if (ok) {
      const shouldOpenWithdraw = searchParams.get("openWithdraw") === "true";
      if (shouldOpenWithdraw) {
        router.push("/pos?openWithdraw=true");
      } else {
        router.push("/pos");
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto p-4">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            KẾT THÚC CA LÀM VIỆC
          </h1>
          <div className="w-full h-px bg-gray-300 mt-4"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 flex flex-col">
            <CollapsibleSection
              title="KIỂM KÊ THỰC TẾ CUỐI CA"
              className="h-full"
            >
              <CashTable
                denominations={denominations}
                onQuantityChange={updateDenominationQuantity}
                onNoteChange={updateDenominationNote}
                onConfirm={handleConfirmCash}
                onEdit={handleEditCash}
                isEditable={true}
                showActions={false}
              />
            </CollapsibleSection>
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <RevenueCard
              revenue={data.revenue}
              cashSummary={data.cashSummary}
              reconciliation={data.reconciliation}
              className="h-full"
            />
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <ShiftInfoCard
              title="THÔNG TIN NGƯỜI KẾT THÚC CA"
              shiftInfo={data.shiftInfo}
              showCashInfo={false}
              showNote={true}
              note={note}
              onNoteChange={setNote}
              isEditable={true}
              className="h-full"
            />
          </div>
        </div>

        <ActionButtons
          onCancel={() => {
            cancelEndShift();
            router.push("/pos");
          }}
          onConfirm={handleOpenConfirm}
          className="mt-8"
          cancelLabel="Hủy"
          confirmLabel="Xác nhận kết thúc ca"
        />

        <Modal
          title="Thông báo"
          description="Xác nhận kết thúc ca"
          isOpen={confirmOpen}
          onClose={() => setConfirmOpen(false)}
        >
          <div className="text-center space-y-3 py-2">
            <div>
              Bạn sẽ kết thúc ca với{" "}
              <span className="font-semibold">
                {formatCurrency(totalActualCash)}
              </span>{" "}
              VND trong két.
            </div>
            {cashDifference !== 0 && (
              <div>
                Chênh lệch{" "}
                <span
                  className={`${cashDifference < 0 ? "text-red-600" : "text-green-600"}`}
                >
                  <span className="font-semibold">
                    {cashDifference < 0
                      ? `- ${formatCurrency(Math.abs(cashDifference))}`
                      : formatCurrency(cashDifference)}
                  </span>{" "}
                  VND
                </span>{" "}
                với hệ thống
              </div>
            )}
            {note && <div>Ghi chú: {note}</div>}
          </div>
          <div className="mt-4 flex justify-center gap-3">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Quay lại
            </Button>
            <Button onClick={handleConfirmEnd}>Xác nhận</Button>
          </div>
        </Modal>
      </div>
    </div>
  );
}
