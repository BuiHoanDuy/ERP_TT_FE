"use client";

import { useGetAllDepartmentsQuery } from "@/store/features/department/departmentApi";
import { EmployeePositionFormModal } from "../employee-position-form";
import { useCreateEmployeePositionMutation } from "@/store/features/employee-position/employeePositionApi";
import { useGetBasePositionsQuery } from "@/store/features/position/positionApi";
import { toast } from "sonner";
import { useGetAllActiveEmployeesQuery } from "@/store/features/employees/employeeApi";
import { useGetAllBaseEmployeeContractsQuery } from "@/store/features/employee-contract/employeeContractApi";
import { EmployeePositionFormValues } from "@/utils";
import { Position } from "@/types/position";

interface CreateEmployeePositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function CreateEmployeePositionModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateEmployeePositionModalProps) {
  const [createEmployeePosition, { isLoading, error }] =
    useCreateEmployeePositionMutation();
  const { data: employeesData } = useGetAllActiveEmployeesQuery();
  const { data: positionsData } = useGetBasePositionsQuery();
  const { data: departmentsData } = useGetAllDepartmentsQuery({});
  const { data: contractsData } = useGetAllBaseEmployeeContractsQuery({
    search: "",
  });

  const handleSubmit = async (data: EmployeePositionFormValues) => {
    try {
      const payload = {
        ...data,
        positionId: data.positionId || undefined,
        departmentId: data.departmentId || undefined,
        startDate: data.startDate.toISOString(),
        endDate: data.endDate ? data.endDate.toISOString() : undefined,
        buddyId: data.buddyId || undefined,
        managerId: data.managerId || undefined,
        contractId: data.contractId || undefined,
        note: data.note || undefined,
      };

      await createEmployeePosition(payload).unwrap();
      toast.success("Thêm mới phân công vị trí thành công");
      onClose();
      onSuccess?.();
    } catch (error: any) {
      // Error handling is done in the form component
    }
  };

  return (
    <EmployeePositionFormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title="Thêm mới phân công vị trí"
      apiError={error}
      isLoading={isLoading}
      employees={Array.isArray(employeesData?.data) ? employeesData.data : []}
      positions={
        ((positionsData?.data || []) as any[]).map((pos) => ({
          Id: pos?.Id ?? pos?.id ?? "",
          Title: pos?.Title ?? pos?.title ?? "",
          Code: pos?.Code ?? pos?.code ?? "",
        })) as Position[]
      }
      departments={(departmentsData?.data || []).map((dept) => ({
        id: dept.id,
        name: dept.name,
        title: dept.name,
        level: dept.level || 0,
      }))}
      employeeContracts={
        Array.isArray(contractsData?.data) ? contractsData.data : []
      }
    />
  );
}
