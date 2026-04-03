import { useState, useCallback } from "react";

export const useModalState = (
  open: boolean,
  onOpenChange: (open: boolean) => void
) => {
  const [selectedFunctionIds, setSelectedFunctionIds] = useState<string[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<
    Record<string, any>
  >({});
  const [searchTerm, setSearchTerm] = useState("");
  const [localMessage, setLocalMessage] = useState<{
    text: string;
    type: string;
  }>({ text: "", type: "" });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  const resetState = useCallback(() => {
    setSelectedFunctionIds([]);
    setSelectedPermissions({});
    setSearchTerm("");
    setLocalMessage({ text: "", type: "" });
    setConfirmOpen(false);
    setIsAssigning(false);
  }, []);

  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      if (!newOpen) {
        resetState();
      }
      onOpenChange(newOpen);
    },
    [onOpenChange, resetState]
  );

  const handleCloseModal = useCallback(() => {
    resetState();
    onOpenChange(false);
  }, [resetState, onOpenChange]);

  return {
    selectedFunctionIds,
    setSelectedFunctionIds,
    selectedPermissions,
    setSelectedPermissions,
    searchTerm,
    setSearchTerm,
    localMessage,
    setLocalMessage,
    confirmOpen,
    setConfirmOpen,
    isAssigning,
    setIsAssigning,
    handleOpenChange,
    handleCloseModal,
    resetState,
  };
};
