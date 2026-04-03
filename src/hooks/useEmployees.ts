import { useCallback } from "react";
import {
  useGetEmployeesQuery,
  useGetEmployeeQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useUpdateEmployeeStatusMutation,
} from "@/store/features/employees/employeeApi";
import { GetEmployeesRequest } from "@/types/employee";

export const useEmployees = (params: GetEmployeesRequest = {}) => {
  const defaultParams: GetEmployeesRequest = {
    pageNum: 1,
    pageSize: 10,
    ...params,
  };

  const {
    data: employeesData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetEmployeesQuery(defaultParams);

  const updateSearchParams = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    employees: employeesData?.data || [],
    pagination: {
      pageNum: employeesData?.pageNum || 1,
      pageSize: employeesData?.pageSize || 10,
      total: employeesData?.total || 0,
    },
    isLoading,
    isError,
    error,
    refetch,
    searchParams: defaultParams,
    updateSearchParams,
  };
};

export const useEmployee = (id: string) => {
  return useGetEmployeeQuery(id, {
    skip: !id,
  });
};

export const useEmployeeMutations = () => {
  const [createEmployee, createEmployeeResult] = useCreateEmployeeMutation();
  const [updateEmployee, updateEmployeeResult] = useUpdateEmployeeMutation();
  const [deleteEmployee, deleteEmployeeResult] = useDeleteEmployeeMutation();
  const [updateEmployeeStatus, updateEmployeeStatusResult] =
    useUpdateEmployeeStatusMutation();

  return {
    createEmployee,
    updateEmployee,
    deleteEmployee,
    updateEmployeeStatus,
    mutations: {
      create: createEmployeeResult,
      update: updateEmployeeResult,
      delete: deleteEmployeeResult,
      updateStatus: updateEmployeeStatusResult,
    },
  };
};
