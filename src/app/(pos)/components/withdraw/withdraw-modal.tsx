"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CardContent } from "@/components/ui/card";
import { StepIndicator, Step } from "./step-indicator";
import {
  WithdrawInfoStep,
  OtpConfirmationStep,
  WithdrawDetailsStep,
  WithdrawCompleteStep,
} from "./steps";
import { useWithdrawModal } from "../../hooks/use-withdraw-modal";
import { usePosSession } from "../../hooks/use-pos-session";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type WithdrawStep = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export function WithdrawModal() {
  const { isOpen, closeModal } = useWithdrawModal();
  const { cashDropLatest, isCashDropLatestLoading } = usePosSession();
  const [currentStep, setCurrentStep] = useState<WithdrawStep>(1);
  const [formData, setFormData] = useState({
    recipient: "",
    managementCode: "",
    amount: 0,
    notes: "",
  });
  const [confirmOpen, setConfirmOpen] = useState(false);

  const steps: Step[] = [
    {
      id: 0,
      title: "Rút tiền",
      description: "Ngày rút tiền",
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      id: 1,
      title: "Thông tin",
      description: "Người rút tiền",
    },
    {
      id: 2,
      title: "Xác nhận OTP",
      description: "Xác nhận người rút tiền",
    },
    {
      id: 3,
      title: "Thông tin rút tiền",
      description: "Số tiền muốn rút",
    },
    {
      id: 4,
      title: "Xác nhận OTP",
      description: "Xác nhận số tiền rút",
    },
    {
      id: 5,
      title: "Hoàn thành",
      description: "",
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
  ];

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep((prev) => (prev + 1) as WithdrawStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => (prev - 1) as WithdrawStep);
    }
  };

  const resetState = () => {
    setCurrentStep(1);
    setFormData({
      recipient: "",
      managementCode: "",
      amount: 0,
      notes: "",
    });
  };

  const handleClose = () => {
    resetState();
    closeModal();
  };

  const requestClose = () => {
    setConfirmOpen(true);
  };

  const handleConfirmCancel = () => {
    setConfirmOpen(false);
  };

  const handleConfirmStop = () => {
    setConfirmOpen(false);
    resetState();
    closeModal();
  };

  const handleFormDataChange = (newData: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  const handleSubmitWithdraw = async () => {
    if (!formData.recipient || !formData.managementCode || !formData.amount) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      // Get posId from localStorage
      const posId =
        typeof window !== "undefined"
          ? localStorage.getItem("posId") || ""
          : "";
      if (!posId) {
        toast.error(
          "Chưa xác định máy POS. Vui lòng bấm 'Đi tới máy POS' trước."
        );
        return;
      }

      await cashDropLatest({
        posId,
        amount: formData.amount,
        note:
          formData.notes ||
          `Rút tiền cho ${formData.recipient} - Mã quản lý: ${formData.managementCode}`,
      });
      handleNext();
    } catch (error) {
      console.error("Failed to submit withdraw:", error);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <WithdrawInfoStep
            onNext={handleNext}
            onBack={handleBack}
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
        );
      case 2:
        return (
          <OtpConfirmationStep
            onNext={handleNext}
            onBack={handleBack}
            title="Xác nhận OTP"
            description="Vui lòng liên hệ với quản lý của bạn để nhận mã OTP"
            employeeCode={formData.managementCode}
          />
        );
      case 3:
        return (
          <WithdrawDetailsStep
            onNext={handleNext}
            onBack={handleBack}
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
        );
      case 4:
        return (
          <OtpConfirmationStep
            onNext={handleSubmitWithdraw}
            onBack={handleBack}
            title="Xác nhận OTP"
            description="Vui lòng liên hệ với quản lý của bạn để nhận mã OTP"
            employeeCode={formData.managementCode}
          />
        );
      case 5:
        return (
          <WithdrawCompleteStep
            onConfirm={handleClose}
            onBack={handleBack}
            formData={formData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(v) => {
        if (!v) {
          requestClose();
        }
      }}
    >
      <DialogContent className="max-w-4xl w-[95vw] p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          {/* Step Indicator */}
          <div className="mb-6">
            <StepIndicator steps={steps} currentStep={currentStep} />
          </div>

          {/* Title */}
          <DialogTitle className="text-center text-2xl font-bold text-gray-900">
            RÚT TIỀN
          </DialogTitle>

          {/* Divider */}
          <div className="border-t border-gray-200 mt-4" />
        </DialogHeader>

        <CardContent className="px-6 pb-6">
          {isCashDropLatestLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Đang xử lý rút tiền...</span>
            </div>
          ) : (
            renderStepContent()
          )}
        </CardContent>
      </DialogContent>
      <ConfirmDialog
        open={confirmOpen}
        title="Dừng giao dịch?"
        description="Bạn có chắc chắn muốn dừng giao dịch rút tiền này? Mọi dữ liệu đang nhập sẽ bị xoá."
        onConfirm={handleConfirmStop}
        onCancel={handleConfirmCancel}
        confirmLabel="Có, dừng giao dịch"
        cancelLabel="Tiếp tục"
      />
    </Dialog>
  );
}
