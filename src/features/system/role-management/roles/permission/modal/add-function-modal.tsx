"use client";

import { Input } from "@/components/ui/input";
import { useAddFunctionModal } from "@/hooks/useAddFunctionModal";
import { FormModal } from "@/components/ui/form-modal";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCallback, useEffect } from "react";
import { FunctionGroupSelect } from "../components/funtion-group-select";
import {
  useModalState,
  usePermissionHandlers,
  useAssignmentLogic,
  useTableContent,
} from "@/hooks/add-function-modal.hooks";

interface AddFunctionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleId: string;
  onSuccess?: (result: { newRoleFunction: any; ancestors: any[] }) => void;
  roleName: string;
}

export default function AddFunctionModal({
  open,
  onOpenChange,
  roleId,
  onSuccess,
  roleName,
}: AddFunctionModalProps) {
  const {
    level1Options,
    selectedParent,
    setSelectedParent,
    level2Options,
    selectedChild,
    setSelectedChild,
    tableData,
    isLoadingTable,
    errorTable,
  } = useAddFunctionModal(open);

  const {
    selectedFunctionIds,
    setSelectedFunctionIds,
    selectedPermissions,
    setSelectedPermissions,
    searchTerm,
    setSearchTerm,
    localMessage,
    confirmOpen,
    setConfirmOpen,
    isAssigning,
    setIsAssigning,
    handleCloseModal,
  } = useModalState(open, onOpenChange);

  useEffect(() => {
    setSelectedFunctionIds([]);
    setSelectedPermissions({});
  }, [selectedChild, setSelectedFunctionIds, setSelectedPermissions]);

  const { handleTogglePermission, handleSelectFunction } =
    usePermissionHandlers(setSelectedPermissions, setSelectedFunctionIds);

  const { handleAssignFunction } = useAssignmentLogic(
    roleId,
    selectedFunctionIds,
    selectedPermissions,
    setIsAssigning,
    setConfirmOpen,
    handleCloseModal,
    onSuccess
  );

  const tableContent = useTableContent(
    tableData,
    selectedPermissions,
    selectedFunctionIds,
    isLoadingTable,
    errorTable,
    searchTerm,
    handleTogglePermission,
    handleSelectFunction
  );

  const handleParentChange = useCallback(
    (value: string) => {
      setSelectedParent(value);
      setSelectedChild("");
      setSearchTerm("");
      setSelectedFunctionIds([]);
      setSelectedPermissions({});
    },
    [
      setSelectedParent,
      setSelectedChild,
      setSearchTerm,
      setSelectedFunctionIds,
      setSelectedPermissions,
    ]
  );

  const handleChildChange = useCallback(
    (value: string) => {
      setSelectedChild(value);
      setSearchTerm("");
    },
    [setSelectedChild, setSearchTerm]
  );

  const handleClearFilter = useCallback(() => {
    setSelectedParent("");
    setSelectedChild("");
    setSearchTerm("");
    setSelectedFunctionIds([]);
    setSelectedPermissions({});
  }, [
    setSelectedParent,
    setSelectedChild,
    setSearchTerm,
    setSelectedFunctionIds,
    setSelectedPermissions,
  ]);

  return (
    <>
      <FormModal
        title={`Thêm Chức Năng Cho Vai Trò "${roleName.length > 50 ? `${roleName.slice(0, 50)}...` : roleName}"`}
        description="Chọn và cấu hình quyền cho các chức năng cần gán cho vai trò này"
        isOpen={open}
        onClose={handleCloseModal}
        onSubmit={handleAssignFunction}
        isSubmitting={isAssigning}
        submitLabel="Gán Chức Năng"
        submittingLabel="Đang gán..."
        cancelLabel="Hủy"
        className="max-w-4xl w-full min-w-[700px] bg-background sm:rounded-lg p-6 shadow-none"
      >
        <div className="p-6 max-h-[80vh] min-h-[550px] flex flex-col">
          <FunctionGroupSelect
            level1Options={level1Options}
            level2Options={level2Options}
            selectedParent={selectedParent}
            onParentChange={handleParentChange}
            selectedChild={selectedChild}
            onChildChange={handleChildChange}
            onClearFilter={handleClearFilter}
          />
          {selectedChild !== "" && (
            <div className="my-4">
              <Input
                placeholder="Tìm kiếm theo tên chức năng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
          <div className="max-h-96 overflow-y-auto rounded-lg shadow-inner border bg-background border-border">
            <Table>
              <TableHeader className="bg-muted text-foreground sticky top-0 text-sm">
                <TableRow>
                  <TableHead className="w-2/6">Chức năng</TableHead>
                  <TableHead className="w-1/12 text-center">Tạo</TableHead>
                  <TableHead className="w-1/12 text-center">Xem</TableHead>
                  <TableHead className="w-1/12 text-center">Sửa</TableHead>
                  <TableHead className="w-1/12 text-center">Xóa</TableHead>
                  <TableHead className="w-1/12 text-center">Chọn</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border">
                {selectedChild !== "" ? (
                  tableContent
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-4 text-muted-foreground"
                    >
                      Vui lòng chọn nhóm chức năng cấp 2 để xem danh sách chức
                      năng.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {localMessage.text && (
            <p
              className={`my-2 text-center text-sm ${
                localMessage.type === "success"
                  ? "text-success"
                  : "text-destructive"
              }`}
            >
              {localMessage.text}
            </p>
          )}
        </div>
      </FormModal>
      <ConfirmDialog
        open={confirmOpen}
        title="Xác nhận gán chức năng"
        description="Bạn có chắc chắn muốn gán chức năng này cho vai trò?"
        onConfirm={handleAssignFunction}
        onCancel={() => setConfirmOpen(false)}
        loading={isAssigning}
      />
    </>
  );
}
