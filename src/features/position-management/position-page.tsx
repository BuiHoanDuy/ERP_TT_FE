"use client";

import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { PositionListingContent } from "./position-listing-content";
import { createColumns } from "./position-table/column";
import { useSearchParams, useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import {
  useDeletePositionMutation,
  useGetPositionsQuery,
} from "@/store/features/position/positionApi";
import { GetPositions } from "@/types/position";
import { useGetStatusPositionQuery } from "@/store/features/code/codeApi";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function PositionPageClient() {
  const router = useRouter();
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const searchParams = useSearchParams();
  const search = searchParams.get("search") || "";
  const filterParam = searchParams.get("status") ?? "";
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));

  const [deletePosition] = useDeletePositionMutation();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [positionToDelete, setPositionToDelete] = useState<GetPositions | null>(
    null
  );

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
  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );
  const status: string | undefined = useMemo(() => {
    if (!filterParam) return undefined;

    const values = filterParam
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    return values.length > 0 ? values.join(",") : undefined;
  }, [filterParam]);

  const {
    data: response,
    error,
    refetch,
  } = useGetPositionsQuery({
    pageNum,
    pageSize,
    sortBy,
    sortDirection,
    search,
    status,
  });
  const { data: statusPosition } = useGetStatusPositionQuery();

  const positions: GetPositions[] = response?.data || [];
  const totalPosition: number = response?.total || 0;

  const columns = createColumns(
    1,
    10,
    statusPosition!,
    (data: GetPositions) => {
      setPositionToDelete(data);
      setIsDeleteDialogOpen(true);
    }
  );

  const handleAdd = () => {
    router.push(
      `/personnel/organization-management/position-management/create/${undefined}`
    );
  };
  const handleDeleteConfirm = async () => {
    try {
      if (positionToDelete?.Id) {
        const result = await deletePosition({
          positionId: positionToDelete.Id,
        }).unwrap();
        toast.success(result.message);
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Có lỗi xảy ra khi xóa mã");
    } finally {
      setIsDeleteDialogOpen(false);
      setPositionToDelete(null);
    }
  };

  if (error || !response) {
    return (
      <div>
        Lỗi khi tải dữ liệu:{" "}
        {error ? JSON.stringify(error) : "Không có dữ liệu"}
      </div>
    );
  }

  return (
    <>
      <PositionListingContent
        positions={positions}
        totalCodes={totalPosition}
        columns={columns}
        onAdd={handleAdd}
      />
      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Xác nhận xóa"
        description={
          positionToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa chức danh{" "}
              <span style={{ fontWeight: "bold" }}>
                {positionToDelete.Title}
              </span>
              ? Hành động này không thể hoàn tác.
            </>
          ) : undefined
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteDialogOpen(false)}
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        className="bg-red-600 hover:bg-red-600/80 hover:cursor-pointer"
      />
    </>
  );
}
