"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useDispatch } from "react-redux";

import { Customer, CustomerFormData, SortState } from "@/types/customer";
import { setCustomers } from "@/store/slices/customerSlice";
import {
  useCreateCustomerMutation,
  useDeleteCustomerMutation,
  useGetCustomersQuery,
} from "@/store/features/customer/customerApi";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
import { Code } from "@/types/code";
import { deriveDateRangeFromColFilter } from "@/utils";
import { GetCustomersRequest, SortDirection } from "@/types/request/customer";
import { parseSort } from "@/utils/sort.utils";
import { CustomersResponse } from "@/types/response/customer";

export type Nullable<T> = T | null;

export interface CustomerListController {
  ui: {
    isLoading: boolean;
    isCreateModalOpen: boolean;
    setIsCreateModalOpen: (open: boolean) => void;
    isDeleteModalOpen: boolean;
    customerToDelete: Nullable<Customer>;
    handleConfirmDelete: () => Promise<void>;
    handleCancelDelete: () => void;
  };
  data: {
    customers: Customer[];
    total: number;
    customerGroups: Code[];
    customerRanks: Code[];
  };
  actions: {
    handleCreate: (payload: CustomerFormData) => Promise<void>;
    handleEdit: (customer: Customer) => void;
    handleViewChildren: (customer: Customer) => void;
    openDelete: (customer: Customer) => void;
  };
  table: {
    pageNum: number;
    pageSize: number;
    sortBy: string;
    sortDirection: SortDirection;
  };
  mutationState: {
    isCreating: boolean;
    isDeleting: boolean;
  };
}

// ---------------------- Main controller hook ----------------------

export function useCustomerListController(): CustomerListController {
  // URL state
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [nameFilter] = useQueryState("Name", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [sortRaw] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [customerGroup] = useQueryState(
    "customerGroup",
    parseAsString.withDefault("")
  );
  const [customerRank] = useQueryState(
    "customerRank",
    parseAsString.withDefault("")
  );
  const [fromDate] = useQueryState("fromDate", parseAsString.withDefault(""));
  const [toDate] = useQueryState("toDate", parseAsString.withDefault(""));
  const [fromDateModified] = useQueryState(
    "fromDateModified",
    parseAsString.withDefault("")
  );
  const [toDateModified] = useQueryState(
    "toDateModified",
    parseAsString.withDefault("")
  );
  const [createdOnFilter] = useQueryState(
    "createdOn",
    parseAsString.withDefault("")
  );
  const [modifiedOnFilter] = useQueryState(
    "modifiedOn",
    parseAsString.withDefault("")
  );

  const { sortBy, sortDirection } = useMemo<SortState>(
    () => parseSort(sortRaw),
    [sortRaw]
  );

  // Priority params directly; fallback from column filter
  const { fromDateParam, toDateParam } = useMemo(() => {
    if (fromDate || toDate) {
      return {
        fromDateParam: fromDate || undefined,
        toDateParam: toDate || undefined,
      };
    }
    return deriveDateRangeFromColFilter(createdOnFilter);
  }, [fromDate, toDate, createdOnFilter]);

  const {
    fromDateParam: fromDateParamModified,
    toDateParam: toDateParamModified,
  } = useMemo(() => {
    if (fromDateModified || toDateModified) {
      return {
        fromDateParam: fromDateModified || undefined,
        toDateParam: toDateModified || undefined,
      };
    }
    return deriveDateRangeFromColFilter(modifiedOnFilter);
  }, [fromDateModified, toDateModified, modifiedOnFilter]);

  // Static codes
  const { data: customerGroupsResponse } = useGetCodesbyTypeQuery({
    type: "CustomerGroup",
  });
  const { data: customerRanksResponse } = useGetCodesbyTypeQuery({
    type: "Rank",
  });
  const customerGroups: Code[] = customerGroupsResponse?.data ?? [];
  const customerRanks: Code[] = customerRanksResponse?.data ?? [];

  const queryArgs: GetCustomersRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: nameFilter || undefined,
      searchBy: searchBy || undefined,
      sortBy,
      sortDirection,
      status: status || undefined,
      customerGroup: customerGroup || undefined,
      customerRank: customerRank || undefined,
      fromDate: fromDateParam,
      toDate: toDateParam,
      fromDateModified: fromDateParamModified,
      toDateModified: toDateParamModified,
    }),
    [
      pageNum,
      pageSize,
      nameFilter,
      searchBy,
      sortBy,
      sortDirection,
      status,
      customerGroup,
      customerRank,
      fromDateParam,
      toDateParam,
      fromDateParamModified,
      toDateParamModified,
    ]
  );

  // Query:
  const { data: customersResponse, isLoading } = useGetCustomersQuery(
    queryArgs,
    {
      selectFromResult: (res) => ({
        isLoading: res.isLoading,
        data: (res.data as CustomersResponse | undefined) ?? {
          data: [],
          total: 0,
        },
      }),
    }
  );

  // Mutations
  const [createCustomer, createState] = useCreateCustomerMutation();
  const [deleteCustomer, deleteState] = useDeleteCustomerMutation();

  // UI state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] =
    useState<Nullable<Customer>>(null);

  const router = useRouter();
  const dispatch = useDispatch();
  const [, startTransition] = useTransition();

  // Push customers vào Redux slice (nếu bạn đang dùng ở nơi khác)
  useEffect(() => {
    if (customersResponse?.data) {
      dispatch(setCustomers(customersResponse.data));
    }
  }, [customersResponse?.data, dispatch]);

  // Actions
  const handleCreate = useCallback(
    async (payload: CustomerFormData) => {
      try {
        await createCustomer(payload).unwrap();
        setIsCreateModalOpen(false);
        toast.success("Tạo khách hàng thành công");
      } catch (e: any) {
        toast.error(e?.data?.message ?? "Tạo khách hàng thất bại");
      }
    },
    [createCustomer]
  );

  const handleEdit = useCallback(
    (customer: Customer) => {
      startTransition(() => {
        router.push(`/sale/customer-management/customer-list/${customer.id}`);
      });
    },
    [router]
  );

  const handleViewChildren = useCallback(
    (customer: Customer) => {
      startTransition(() => {
        router.push(`/sale/customer-management/customer-list/${customer.id}`);
      });
    },
    [router]
  );

  const openDelete = useCallback((customer: Customer) => {
    setCustomerToDelete(customer);
    setIsDeleteModalOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!customerToDelete) return;
    try {
      await deleteCustomer({ id: customerToDelete.id }).unwrap();
      toast.success("Xóa khách hàng thành công");
    } catch (e: any) {
      toast.error(e?.data?.message ?? "Xóa khách hàng thất bại");
    } finally {
      setIsDeleteModalOpen(false);
      setCustomerToDelete(null);
    }
  }, [customerToDelete, deleteCustomer]);

  const handleCancelDelete = useCallback(() => {
    setIsDeleteModalOpen(false);
    setCustomerToDelete(null);
  }, []);

  return {
    ui: {
      isLoading,
      isCreateModalOpen,
      setIsCreateModalOpen,
      isDeleteModalOpen,
      customerToDelete,
      handleConfirmDelete,
      handleCancelDelete,
    },
    data: {
      customers: customersResponse?.data ?? [],
      total: customersResponse?.total ?? 0,
      customerGroups,
      customerRanks,
    },
    actions: {
      handleCreate,
      handleEdit,
      handleViewChildren,
      openDelete,
    },
    table: {
      pageNum,
      pageSize,
      sortBy,
      sortDirection,
    },
    mutationState: {
      isCreating: createState.isLoading,
      isDeleting: deleteState.isLoading,
    },
  };
}
