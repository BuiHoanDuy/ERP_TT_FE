"use client";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import React, { useMemo, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { GetEmployeesRequest, Employee } from "@/types/employee";
import { EmployeesListingContent } from "./employee-listing-content";
import { useEmployees } from "@/hooks/useEmployees";
import { createColumns } from "./employee-tables/columns";
import { parseAsArrayOf } from "nuqs";
import { AddEmployeeModal } from "./add-employee-modal";
import EmployeeImportModal from "./employee-import-modal";
import {
  useCreateEmployeeMutation,
  useDeleteEmployeeMutation,
} from "@/store/features/employees/employeeApi";
import { EmployeeFormValues } from "./schema";
import { toast } from "sonner";
import { UseFormSetError } from "react-hook-form";
import { handleValidationError } from "@/utils/handleValidationError";
import dayjs from "dayjs";

export default function EmployeesListingPage() {
  const router = useRouter();
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [email] = useQueryState("Email", parseAsString.withDefault(""));
  const [description] = useQueryState(
    "Description",
    parseAsString.withDefault("")
  );
  const [startDate] = useQueryState("startDate", parseAsString.withDefault(""));
  const [endDate] = useQueryState("endDate", parseAsString.withDefault(""));

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [createEmployee, { isLoading: isCreating }] =
    useCreateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();
  const [formSetError, setFormSetError] =
    useState<UseFormSetError<EmployeeFormValues> | null>(null);
  const [statuses] = useQueryState(
    "status",
    parseAsArrayOf(parseAsString).withDefault([])
  );

  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "createdOn", sortDirection: "desc" };
      }
      try {
        let sortArray: { id: string; desc: boolean }[];
        if (Array.isArray(sortParam)) {
          sortArray = sortParam;
        } else if (typeof sortParam === "string") {
          sortArray = JSON.parse(sortParam);
        } else {
          return { sortBy: "createdOn", sortDirection: "desc" };
        }
        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "createdOn", sortDirection: "desc" };
        }
        const { id, desc } = sortArray[0];

        const fieldMapping: Record<string, string> = {
          CreatedOn: "createdOn",
          ModifiedOn: "modifiedOn",
          EmployeeCode: "employeeCode",
          FirstName: "firstName",
          LastName: "lastName",
          FullName: "fullName",
          Email: "email",
          Phone: "phone",
          personalInfo: "fullName",
          Description: "email",
          userCount: "gender",
          createdOn: "createdOn",
        };

        const mappedSortBy = fieldMapping[id] || id.toLowerCase();
        const validSortFields = [
          "createdOn",
          "modifiedOn",
          "employeeCode",
          "firstName",
          "lastName",
          "fullName",
          "email",
          "phone",
          "gender",
        ];

        const finalSortBy = validSortFields.includes(mappedSortBy)
          ? mappedSortBy
          : "createdOn";

        return {
          sortBy: finalSortBy,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "createdOn", sortDirection: "desc" };
      }
    },
    []
  );

  const processSearchParams = useCallback(() => {
    let finalSearch = search?.trim() || undefined;
    let finalSearchBy = searchBy || undefined;

    if (email?.trim()) {
      finalSearch = email.trim();
      finalSearchBy = "email";
    } else if (description?.trim()) {
      finalSearch = description.trim();
      finalSearchBy = "description";
    }

    return { search: finalSearch, searchBy: finalSearchBy };
  }, [search, searchBy, email, description]);

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );
  const { search: finalSearch, searchBy: finalSearchBy } = useMemo(
    () => processSearchParams(),
    [processSearchParams]
  );

  const filters: GetEmployeesRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: finalSearch,
      searchBy: finalSearchBy,
      sortBy,
      sortDirection,
      status: statuses.length > 0 ? statuses.join(",") : undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    }),
    [
      pageNum,
      pageSize,
      finalSearch,
      finalSearchBy,
      sortBy,
      sortDirection,
      statuses,
      startDate,
      endDate,
    ]
  );

  const {
    employees,
    pagination,
    error,
    // isLoading,
  } = useEmployees(filters);

  const handleViewDetail = useCallback(
    (employee: Employee) => {
      router.push(
        `/personnel/employee-management/employee-list/${employee.id}`
      );
    },
    [router]
  );

  const handleDeleteEmployee = useCallback(
    async (employee: Employee) => {
      try {
        const result = await deleteEmployee(employee.id).unwrap();
        if (result.succeeded) {
          toast.success(`Đã xóa nhân viên ${employee.fullName} thành công!`);
        } else {
          toast.error("Xóa nhân viên thất bại: " + result.message);
        }
      } catch (error: any) {
        console.error("Delete employee failed:", error);
        const errorMessage =
          error?.data?.message || "Có lỗi xảy ra khi xóa nhân viên";
        toast.error(errorMessage);
      }
    },
    [deleteEmployee]
  );

  const handleDateRangeChange = useCallback(
    (from?: Date, to?: Date) => {
      const params = new URLSearchParams(window.location.search);
      if (from) {
        params.set("startDate", dayjs(from).format("YYYY-MM-DD"));
      } else {
        params.delete("startDate");
      }
      if (to) {
        params.set("endDate", dayjs(to).format("YYYY-MM-DD"));
      } else {
        params.delete("endDate");
      }
      params.set("pageNum", "1");
      router.push(`?${params.toString()}`);
    },
    [router]
  );

  const handleResetFilters = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    params.delete("startDate");
    params.delete("endDate");
    params.delete("search");
    params.delete("sortBy");
    params.delete("sortDirection");
    params.set("pageNum", "1");
    router.push(`?${params.toString()}`);
  }, [router]);

  const columns = useMemo(
    () =>
      createColumns(pageNum, pageSize, handleViewDetail, handleDeleteEmployee),
    [pageNum, pageSize, handleViewDetail, handleDeleteEmployee]
  );

  const handleCreateEmployee = async (data: EmployeeFormValues) => {
    try {
      const genderMap: Record<string, string> = {
        Nam: "M",
        Nữ: "F",
      };

      const maritalStatusMap: Record<string, string> = {
        "Độc thân": "S",
        "Đã kết hôn": "M",
        "Ly hôn": "D",
        "Góa phụ/Góa chồng": "W",
      };

      const payload: any = {
        employeeCode:
          data.employeeCode ||
          `EMP${String(pagination.total + 1).padStart(3, "0")}`,
        firstName: data.firstName,
        lastName: data.lastName,
        userName: data.userName || undefined,
        email: data.email || undefined,
        phone: data.phoneNumber || undefined,
        address: data.address || undefined,
        dateOfBirth: data.dateOfBirth || undefined,
        nationalId: data.nationalId || undefined,
        gender: data.gender ? genderMap[data.gender] : undefined,
        maritalStatus: data.maritalStatus
          ? maritalStatusMap[data.maritalStatus]
          : undefined,
        userId: data.linkedAccount || undefined,
        user: data.linkedAccount ? { id: data.linkedAccount } : undefined,
      };

      const result = await createEmployee(payload).unwrap();
      if (result.succeeded) {
        toast.success("Thêm nhân viên thành công!");
        setIsCreateModalOpen(false);
      } else {
        toast.error("Thêm nhân viên thất bại: " + result.message);
      }
    } catch (error: any) {
      handleValidationError(error?.data?.errors, { showToast: true });
      const status = error?.status;
      const serverMsg: string | undefined =
        error?.data?.message || error?.error || error?.message;
      const msg = (serverMsg || "").toLowerCase();
      if (formSetError) {
        if (msg.includes("mã nhân viên") || msg.includes("employee code")) {
          formSetError("employeeCode", {
            type: "manual",
            message: serverMsg || "Mã nhân viên đã tồn tại",
          });
        }
        if (msg.includes("email")) {
          formSetError("email", {
            type: "manual",
            message: serverMsg || "Email đã tồn tại",
          });
        }
        if (msg.includes("số điện thoại") || msg.includes("phone")) {
          formSetError("phoneNumber", {
            type: "manual",
            message: serverMsg || "Số điện thoại đã tồn tại",
          });
        }
        if (
          msg.includes("cmnd") ||
          msg.includes("cccd") ||
          msg.includes("national id")
        ) {
          formSetError("nationalId", {
            type: "manual",
            message: serverMsg || "CMND/CCCD đã tồn tại",
          });
        }
      }
      toast.error(
        serverMsg ||
          `Thêm nhân viên thất bại${status ? ` (HTTP ${status})` : ""}`
      );
    }
  };

  if (error) {
    return <div>Error loading employees: {error.toString()}</div>;
  }

  return (
    <>
      <EmployeesListingContent
        employees={employees}
        totalEmployees={pagination.total}
        columns={columns}
        onAdd={() => setIsCreateModalOpen(true)}
        onImport={() => setIsImportModalOpen(true)}
        startDate={startDate}
        endDate={endDate}
        onDateRangeChange={handleDateRangeChange}
        onResetFilters={handleResetFilters}
      />

      <AddEmployeeModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateEmployee}
        isLoading={isCreating}
        onRegisterSetError={(setter) => setFormSetError(() => setter)}
      />

      <EmployeeImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </>
  );
}
