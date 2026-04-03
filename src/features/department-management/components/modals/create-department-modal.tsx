"use client";

import { useGetAllDepartmentsTreeQuery } from "@/store/features/department/departmentApi";
import { DepartmentFormModal } from "../department-form";
import { useCreateDepartmentMutation } from "@/store/features/department/departmentApi";
import { useGetDepartmentTypesQuery } from "@/store/features/code/codeApi";
import { toast } from "sonner";
import { useGetAllBaseEmployeesQuery } from "@/store/features/employees/employeeApi";
import { DepartmentFormValues } from "@/utils";
import { DepartmentData } from "@/types/department";

interface CreateDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  parentDepartment?: DepartmentData;
}

export function CreateDepartmentModal({
  isOpen,
  onClose,
  onSuccess,
  parentDepartment,
}: CreateDepartmentModalProps) {
  const [createDepartment, { isLoading, error }] =
    useCreateDepartmentMutation();
  const { data: employeesData } = useGetAllBaseEmployeesQuery({ search: "" });
  const { data: departmentsData } = useGetAllDepartmentsTreeQuery();
  const { data: departmentTypesData } = useGetDepartmentTypesQuery();

  const handleSubmit = async (data: DepartmentFormValues) => {
    const payload = {
      ...data,
      parentId: data.parentId || null,
      level: data.level || 1,
      departmentType: data.departmentType,
      location: data.location,
      description: data.description,
      leaderId: data.leaderId || "",
    };

    try {
      await createDepartment(payload).unwrap();
      toast.success("Thêm mới phòng ban thành công");
      onSuccess?.();
      onClose();
    } catch (error: any) {
      if (error.status === 400 && error.data?.errors) {
        const firstErrorKey = Object.keys(error.data.errors)[0];
        const firstError = error.data.errors[firstErrorKey]?.[0];
        if (firstError) {
          toast.error(firstError);
        } else {
          toast.error(error.data?.message || "Có lỗi xảy ra khi thêm mới phòng ban");
        }
      } else {
        toast.error(error.data?.message || "Có lỗi xảy ra khi thêm mới phòng ban");
      }
    }
  };

  return (
    <DepartmentFormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      onSuccess={onSuccess}
      title={
        parentDepartment
          ? `Thêm phòng ban con - ${parentDepartment.name}`
          : "Thêm mới phòng ban"
      }
      apiError={error}
      isLoading={isLoading}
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
      parentDepartment={parentDepartment}
    />
  );
}
