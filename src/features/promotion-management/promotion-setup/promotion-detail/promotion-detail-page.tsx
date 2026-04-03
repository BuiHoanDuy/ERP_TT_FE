import { createColumns } from "./promotion-detail-table/column";
import { PromotionDetailListingContent } from "./promotion-detail-listing";
import { parseAsInteger, useQueryState } from "nuqs";
import { useSearchParams } from "next/navigation";
import { DisplayPromotionDetail } from "@/types/promotion-detail";
import {
  useDeletePromotionDetailMutation,
  useGetAllPromotionDetailQuery,
} from "@/store/features/promotion-detail/promotionDetailApi";
import { useState } from "react";
import { PromotionDetailModal } from "./action-modal-promotion-detail/modal";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog"; // Giả định component này tồn tại

interface PromotionDetailPageProps {
  id: string;
  name: string;
  type: string;
}

export function PromotionDetailPage({
  id,
  name,
  type,
}: PromotionDetailPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [promotionToDelete, setPromotionToDelete] =
    useState<DisplayPromotionDetail | null>(null);

  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const searchParams = useSearchParams();
  const search = searchParams.get("search") || "";
  const promotionId = id;
  const promotionName = name;
  const promotionType = type;
  const { data: promotionDetails, isLoading: isLoadingPromotions } =
    useGetAllPromotionDetailQuery({
      pageNum,
      pageSize,
      search,
      id: promotionId,
    });
  const [deletePromotionDetail] = useDeletePromotionDetailMutation();

  const handleAddPromotionDetail = () => {
    setIsModalOpen(true);
  };

  const handleDeletePromotionDetail = (detail: DisplayPromotionDetail) => {
    setPromotionToDelete(detail);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!promotionToDelete) return;

    try {
      const result = await deletePromotionDetail({
        id: promotionToDelete.Id,
      }).unwrap();
      if (!result?.succeeded) {
        toast.error(result?.message || "Xóa thất bại!");
        return;
      }
      toast.success("Xóa thành công!");
      setIsDeleteDialogOpen(false);
      setPromotionToDelete(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Đã có lỗi khi xóa!");
      setIsDeleteDialogOpen(false);
      setPromotionToDelete(null);
    }
  };

  const columns = createColumns(pageNum, pageSize, handleDeletePromotionDetail);

  if (isLoadingPromotions) {
    return <div>...Loading</div>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">
        Chi tiết khuyến mãi &quot;{promotionName}&quot;
      </h2>
      <PromotionDetailListingContent
        promotions={promotionDetails?.data ?? []}
        totalCodes={promotionDetails?.data.length ?? 0}
        columns={columns}
        onAdd={handleAddPromotionDetail}
      />
      <PromotionDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        promotionId={promotionId}
        promotionType={promotionType}
      />
      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Xác nhận xóa"
        description={
          promotionToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa khuyến mãi{" "}
              <strong>{promotionToDelete.ProductName}</strong>? Hành động này
              không thể hoàn tác.
            </>
          ) : undefined
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setIsDeleteDialogOpen(false);
          setPromotionToDelete(null);
        }}
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        className="bg-red-600 hover:bg-red-600/80 hover:cursor-pointer"
      />
    </div>
  );
}
