"use client";

import { createColumns } from "./voucher-tables/columns";

import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import React, { useMemo, useCallback, useState } from "react";
import { VouchersListingContent } from "./voucher-listing-content";
import {
  useDeleteVoucherMutation,
  useGetVouchersQuery,
  useUpdateStatusMutation,
} from "@/store/features/voucher/voucherApi";
import { useSearchParams } from "next/navigation";
import { BaseSearchRequest } from "@/types/response";
import { TimeRangeFilter } from "./voucher-tables/time-range-filter";
import { toast } from "sonner";
import { Voucher } from "@/types/voucher";
import { VoucherModal } from "./action-modal/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function VouchersListingPage() {
  // Get URL query parameters for pagination and filtering
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [searchBy] = useQueryState("searchBy", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [validFrom] = useQueryState("validFrom", parseAsString.withDefault(""));
  const [validTo] = useQueryState("validTo", parseAsString.withDefault(""));

  // Memoize the parseSort function to prevent recreation on every render
  const parseSort = useCallback(
    (
      sortParam: string | any
    ): { sortBy: string; sortDirection: "asc" | "desc" } => {
      if (!sortParam) {
        return { sortBy: "CreatedOn", sortDirection: "desc" };
      }
      try {
        let sortArray: { id: string; desc: boolean }[];
        if (Array.isArray(sortParam)) {
          sortArray = sortParam;
        } else if (typeof sortParam === "string") {
          sortArray = JSON.parse(sortParam);
        } else {
          return { sortBy: "", sortDirection: "asc" };
        }
        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "", sortDirection: "asc" };
        }
        const { id, desc } = sortArray[0];
        return {
          sortBy: id,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "", sortDirection: "asc" };
      }
    },
    []
  );

  // Memoize the processSearchParams function
  const processSearchParams = useCallback(() => {
    const finalSearch = search || undefined;
    const finalSearchBy = searchBy || undefined;
    return { search: finalSearch, searchBy: finalSearchBy };
  }, [search, searchBy]);

  // Memoize the processStatus function
  const processStatus = useCallback((statusParam: string | null) => {
    if (!statusParam) return undefined;
    return statusParam;
  }, []);

  // Memoize the parsed values to prevent recalculation
  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );
  const { search: finalSearch } = useMemo(
    () => processSearchParams(),
    [processSearchParams]
  );
  const finalStatus = useMemo(
    () => processStatus(status),
    [processStatus, status]
  );

  const searchParams = useSearchParams();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const [mode, setMode] = useState<"add" | "edit">("add");

  const [deleteVoucher] = useDeleteVoucherMutation();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [voucherToDelete, setVoucherToDelete] = useState<Voucher | null>(null);
  const [updateStatus] = useUpdateStatusMutation();

  const handleAddVoucher = () => {
    setMode("add");
    setSelectedVoucher(null);
    setIsModalOpen(true);
  };

  const handleEditVoucher = (data: Voucher) => {
    setSelectedVoucher(data);
    setMode("edit");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedVoucher(null);
  };

  const handleDeleteConfirm = async () => {
    try {
      if (voucherToDelete?.id) {
        const response = await deleteVoucher({
          id: voucherToDelete.id,
        }).unwrap();
        toast.success(response.message);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Có lỗi xảy ra khi xóa mã");
    } finally {
      setIsDeleteDialogOpen(false);
      setVoucherToDelete(null);
    }
  };

  const handleToggleStatus = async (voucher: Voucher, newStatus: string) => {
    try {
      const response = await updateStatus({
        id: voucher.id!,
        status: newStatus,
      }).unwrap();
      toast.success(response.message || "Cập nhật trạng thái thành công!");
    } catch (err: any) {
      toast.error(
        err?.data?.message || "Có lỗi xảy ra khi cập nhật trạng thái"
      );
    }
  };

  // Memoize the filters object to prevent recreation on every render
  const filters: BaseSearchRequest = useMemo(
    () => ({
      pageNum,
      pageSize,
      search: finalSearch,
      sortBy,
      sortDirection,
      status: finalStatus,
      validFrom: searchParams.get("validFrom") || undefined,
      validTo: searchParams.get("validTo") || undefined,
    }),
    [
      pageNum,
      pageSize,
      finalSearch,
      sortBy,
      sortDirection,
      finalStatus,
      validFrom,
      validTo,
    ]
  );

  const { data: vouchersResponse } = useGetVouchersQuery(filters);

  const columns = createColumns(
    pageNum,
    pageSize,
    handleEditVoucher,
    (data: Voucher) => {
      setVoucherToDelete(data);
      setIsDeleteDialogOpen(true);
    },
    handleToggleStatus
  );

  return (
    <div>
      <TimeRangeFilter />
      <VouchersListingContent
        vouchers={vouchersResponse?.data || []}
        totalVouchers={vouchersResponse?.total || 0}
        columns={columns}
        onAdd={handleAddVoucher}
      />
      <VoucherModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        mode={mode}
        voucher={selectedVoucher!}
        allVouchers={vouchersResponse?.data || []}
      />
      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Xác nhận xóa"
        description={
          voucherToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa voucher{" "}
              <strong>{voucherToDelete.code}</strong>? Hành động này không thể
              hoàn tác.
            </>
          ) : undefined
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteDialogOpen(false)}
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        className="bg-red-600 hover:bg-red-600/80 hover:cursor-pointer"
      />
    </div>
  );
}
