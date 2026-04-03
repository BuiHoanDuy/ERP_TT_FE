import { useCallback } from "react";
import { toast } from "sonner";
import {
  useAssignFunctionsToRoleMutation,
  useGetFunctionsByRoleAndLevelQuery,
} from "@/store/features/roleFunctions/roleFunctionApi";
import { getViErrorMessage } from "@/utils/errorMessages";

export const useAssignmentLogic = (
  roleId: string,
  selectedFunctionIds: string[],
  selectedPermissions: Record<string, any>,
  setIsAssigning: React.Dispatch<React.SetStateAction<boolean>>,
  setConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>,
  handleCloseModal: () => void,
  onSuccess?: (result: { newRoleFunction: any; ancestors: any[] }) => void
) => {
  const [assignFunctionsToRole] = useAssignFunctionsToRoleMutation();
  const { refetch: refetchRoles } = useGetFunctionsByRoleAndLevelQuery({
    roleId,
    level: "1",
  });

  const validateAssignment = useCallback(() => {
    if (selectedFunctionIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất một chức năng để gán.");
      return false;
    }

    const functionsToAssign = selectedFunctionIds
      .map((id) => ({
        functionId: id,
        ...(selectedPermissions[id] || {
          create: false,
          read: false,
          update: false,
          delete: false,
        }),
      }))
      .filter((func) => func.create || func.read || func.update || func.delete);

    if (functionsToAssign.length === 0) {
      toast.error(
        "Vui lòng chọn ít nhất một quyền (Tạo, Xem, Sửa, Xóa) cho các chức năng đã chọn!"
      );
      return false;
    }

    return functionsToAssign;
  }, [selectedFunctionIds, selectedPermissions]);

  const handleAssignFunction = useCallback(async () => {
    const functionsToAssign = validateAssignment();
    if (!functionsToAssign) return;

    setIsAssigning(true);

    try {
      const response = await assignFunctionsToRole({
        roleId,
        functions: functionsToAssign,
      }).unwrap();

      if (response && response.succeeded) {
        toast.success(
          `Đã gán thành công ${functionsToAssign.length} chức năng.`
        );
        refetchRoles();
        if (onSuccess) {
          onSuccess({ newRoleFunction: response.data, ancestors: [] });
        }
        handleCloseModal();
        return true;
      } else {
        toast.error(response?.message || "Gán chức năng thất bại.");
        return false;
      }
    } catch (error: any) {
      if (error.status === 429 && error.data?.code === "RATE_LIMIT_EXCEEDED") {
        toast.error(
          "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút."
        );
      } else {
        const errorMessage = getViErrorMessage(error);
        toast.error(errorMessage);
      }
      return false;
    } finally {
      setIsAssigning(false);
    }
  }, [
    roleId,
    selectedFunctionIds,
    selectedPermissions,
    assignFunctionsToRole,
    refetchRoles,
    onSuccess,
    handleCloseModal,
    validateAssignment,
    setIsAssigning,
  ]);

  return {
    handleAssignFunction,
  };
};
