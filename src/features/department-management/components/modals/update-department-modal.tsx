"use client";

import { useGetAllDepartmentsTreeQuery } from "@/store/features/department/departmentApi";
import { DepartmentFormModal } from "../department-form";
import {
  useUpdateDepartmentMutation,
  useGetDepartmentByIdQuery,
} from "@/store/features/department/departmentApi";
import { useGetDepartmentTypesQuery } from "@/store/features/code/codeApi";
import { toast } from "sonner";
import { useGetAllBaseEmployeesQuery } from "@/store/features/employees/employeeApi";
import { DepartmentFormValues } from "@/utils";
import { DepartmentData } from "@/types/department";

interface UpdateDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  departmentId?: string;
}

export function UpdateDepartmentModal({
  isOpen,
  onClose,
  onSuccess,
  departmentId,
}: UpdateDepartmentModalProps) {
  const [updateDepartment, { isLoading, error }] =
    useUpdateDepartmentMutation();
  const { data: departmentDetail } = useGetDepartmentByIdQuery(
    departmentId || "",
    { skip: !departmentId || !isOpen }
  );
  const { data: employeesData } = useGetAllBaseEmployeesQuery({ search: "" });
  const { data: departmentsData } = useGetAllDepartmentsTreeQuery();
  const { data: departmentTypesData } = useGetDepartmentTypesQuery();

  const handleSubmit = async (data: DepartmentFormValues) => {
    if (!departmentId) return;

    const payload = {
      ...data,
      parentId: data.parentId || null,
      level: data.level || 1,
      departmentType: data.departmentType || "",
      location: data.location || undefined,
      description: data.description || undefined,
      leaderId: data.leaderId || "",
      status: data.status || "ACT",
    };

    try {
      await updateDepartment({ id: departmentId, data: payload }).unwrap();
      toast.success("Cập nhật phòng ban thành công");
      onSuccess?.();
      onClose();
    } catch (error: any) {
      if (error.status === 400 && error.data?.errors) {
        const firstErrorKey = Object.keys(error.data.errors)[0];
        const firstError = error.data.errors[firstErrorKey]?.[0];
        if (firstError) {
          toast.error(firstError);
        } else {
          toast.error(error.data?.message || "Có lỗi xảy ra khi cập nhật phòng ban");
        }
      } else {
        toast.error(error.data?.message || "Có lỗi xảy ra khi cập nhật phòng ban");
      }
    }
  };

  const initialData: DepartmentData | undefined = departmentDetail?.data
    ? {
        id: departmentDetail.data.id,
        code: departmentDetail.data.code,
        name: departmentDetail.data.name,
        parentId: departmentDetail.data.parentId,
        level: departmentDetail.data.level,
        location: departmentDetail.data.location || "",
        description: departmentDetail.data.description || "",
        leaderId: departmentDetail.data.leaderId,
        departmentType: departmentDetail.data.departmentType,
        status: departmentDetail.data.status,
      }
    : undefined;

  return (
    <DepartmentFormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      onSuccess={onSuccess}
      title="Cập nhật phòng ban"
      apiError={error}
      isLoading={isLoading}
      isUpdate={true}
      initialData={initialData}
      employees={Array.isArray(employeesData?.data) ? employeesData.data : []}
      departments={
        Array.isArray(departmentsData?.data)
          ? departmentsData.data.map((dept) => ({
              ...dept,
              location: dept.location || "",
              description: dept.description || "",
            }))
          : []
      }
      departmentTypes={
        Array.isArray(departmentTypesData?.data) ? departmentTypesData.data : []
      }
    />
  );
}
