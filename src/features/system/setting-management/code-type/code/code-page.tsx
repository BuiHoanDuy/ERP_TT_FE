"use client";

import { CodeResponse } from "@/types/code";
import { createColumns } from "./code-table/columns";
import {
  useDeleteCodeMutation,
  useGetAllCodeQuery,
  useGetStatusCodeQuery,
} from "@/store/features/code/codeApi";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { parseAsInteger, useQueryState } from "nuqs";
import { CodeModal } from "@/components/modal/code-modal";
import { toast } from "sonner";
import { CodesListingContent } from "./code-listing-content";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function CodePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState<CodeResponse | null>(null);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [deleteCode] = useDeleteCodeMutation();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [codeToDelete, setCodeToDelete] = useState<CodeResponse | null>(null);
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const searchParams = useSearchParams();
  const search = searchParams.get("search") || "";
  const filterParam = searchParams.get("status") ?? "";

  const status: string[] | undefined = useMemo(() => {
    if (!filterParam) return undefined;

    const values = filterParam
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    return values.length > 0 ? values : undefined;
  }, [filterParam]);

  const { data: statusCode, isLoading: isStatusCodeLoading } =
    useGetStatusCodeQuery();
  const codeTypeIdFromQuery = searchParams.get("codeTypeId") || "";
  const {
    data: response,
    isLoading: isCodeLoading,
    error,
    refetch,
  } = useGetAllCodeQuery({
    codeTypeId: codeTypeIdFromQuery,
    pageNum,
    pageSize,
    search,
    status,
  });

  const codes: CodeResponse[] = response?.data || [];
  const totalCodes: number = response?.total || 0;

  const columns = createColumns(
    pageNum,
    pageSize,
    statusCode!,
    (data: CodeResponse) => {
      if (data.CanEdit) {
        setSelectedCode(data);
        setMode("edit");
        setIsModalOpen(true);
      } else {
        toast.warning("Không thể chỉnh sửa mã này!");
      }
    },
    (data: CodeResponse) => {
      if (data.CanDelete) {
        setCodeToDelete(data);
        setIsDeleteDialogOpen(true);
      } else {
        toast.warning("Không thể xóa mã này!");
      }
    }
  );

  const handleDeleteConfirm = async () => {
    try {
      if (codeToDelete?.Id) {
        await deleteCode({ codeId: codeToDelete.Id }).unwrap();
        toast.success("Xóa mã thành công");
        refetch();
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Có lỗi xảy ra khi xóa mã");
    } finally {
      setIsDeleteDialogOpen(false);
      setCodeToDelete(null);
    }
  };

  if (isCodeLoading || isStatusCodeLoading)
    return <div>Đang tải dữ liệu...</div>;

  if (error || !response) {
    return (
      <div>
        Lỗi khi tải dữ liệu:{" "}
        {error ? JSON.stringify(error) : "Không có dữ liệu"}
      </div>
    );
  }

  const handleAdd = () => {
    setSelectedCode(null);
    setMode("add");
    setIsModalOpen(true);
  };

  const handleCodeUpdated = () => {
    setIsModalOpen(false);
    refetch();
  };

  return (
    <div>
      <CodesListingContent
        codes={codes}
        totalCodes={totalCodes}
        columns={columns}
        onAdd={handleAdd}
      />
      <CodeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={mode}
        code={selectedCode}
        onCodeUpdated={handleCodeUpdated}
        codeTypeId={codeTypeIdFromQuery}
      />
      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Xác nhận xóa"
        description={
          codeToDelete
            ? `Bạn có chắc chắn muốn xóa mã "${codeToDelete.Code}"? Hành động này không thể hoàn tác.`
            : undefined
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
