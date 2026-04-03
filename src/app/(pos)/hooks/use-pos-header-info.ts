"use client";
import { useGetDepartmentByIdQuery } from "@/store/features/department/departmentApi";
import { useAuthStore } from "@/hooks/useAuth";

export function usePosHeaderInfo({
  shopId,
  employeeId,
}: { shopId?: string; employeeId?: string } = {}) {
  const { user, employee } = useAuthStore();

  const fallbackShopId = shopId ?? "1000000001";
  const fallbackEmployeeId = employeeId ?? employee?.id;

  const { data: deptRes, isLoading: isDeptLoading } = useGetDepartmentByIdQuery(
    fallbackShopId,
    {
      skip: !fallbackShopId,
    }
  );

  const shopAddress =
    (deptRes as any)?.data?.location ??
    (deptRes as any)?.location ??
    (deptRes as any)?.data?.address ??
    (deptRes as any)?.address ??
    "";

  const employeeName = employee?.fullName ?? user?.userName ?? "";

  return {
    shopAddress,
    employeeName,
    employeeId: fallbackEmployeeId,
    isLoading: isDeptLoading,
  };
}
