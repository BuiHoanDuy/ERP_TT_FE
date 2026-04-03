"use client";

import { useState, useMemo } from "react";
import { useQueryState, parseAsInteger } from "nuqs";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useDeletePromotionMutation,
  useGetAllPromotionsQuery,
  useUpdateStatusMutation,
} from "@/store/features/promotion/promotionApi";
import { Promotion } from "@/types/promotion";
import { ModuleType } from "@/types/code";
import { PromotionListingContent } from "./promotion-listing-content";
import { PromotionModal } from "./action-modal/modal";
import { createColumns } from "./promotion-table/column";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";

export const applyDate: ModuleType = {
  data: [
    {
      Id: "AD001",
      Name: "7 ngày tới",
      Code: "7d",
      Value: "7",
      Description: "Các promotion còn hạn trong 7 ngày tới",
      DisplayAs: "7 ngày tới",
    },
    {
      Id: "AD002",
      Name: "14 ngày tới",
      Code: "14d",
      Value: "14",
      Description: "Các promotion còn hạn trong 14 ngày tới",
      DisplayAs: "14 ngày tới",
    },
    {
      Id: "AD003",
      Name: "30 ngày tới",
      Code: "30d",
      Value: "30",
      Description: "Các promotion còn hạn trong 30 ngày tới",
      DisplayAs: "30 ngày tới",
    },
  ],
};

export function PromotionPage() {
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(
    null
  );
  const [mode, setMode] = useState<"add" | "edit">("add");

  const [deletePromotion] = useDeletePromotionMutation();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [promotionToDelete, setPromotionToDelete] = useState<Promotion | null>(
    null
  );
  const [updateStatus] = useUpdateStatusMutation();
  const { data: promotionType, isLoading: isLoadingPromotionType } =
    useGetCodesbyTypeQuery({ type: "PromotionType" });
  const { data: saleChannel, isLoading: isLoadingSaleChannel } =
    useGetCodesbyTypeQuery({ type: "SaleChannel" });
  const { data: benefitTypes, isLoading: isLoadingBenefitTypes } =
    useGetCodesbyTypeQuery({ type: "BenefitType" });

  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const searchParams = useSearchParams();
  const search = searchParams.get("search") || "";

  const filterParamSaleChannel = searchParams.get("saleChannel") ?? "";
  const filterParamPromotionType = searchParams.get("promotionType") ?? "";
  const filterParamApplyDate = searchParams.get("applyDate") ?? "";

  const processedSaleChannel: string | undefined = useMemo(() => {
    if (!filterParamSaleChannel) return undefined;
    const values = filterParamSaleChannel
      .split(",")
      .map((v) => v.trim())
      .filter((v) => saleChannel!.data.some((item) => item.Code === v));
    return values.length > 0 ? values.join(",") : undefined;
  }, [filterParamSaleChannel]);

  const processedPromotionType: string | undefined = useMemo(() => {
    if (!filterParamPromotionType) return undefined;
    const values = filterParamPromotionType
      .split(",")
      .map((v) => v.trim())
      .filter((v) => promotionType!.data.some((item) => item.Code === v));
    return values.length > 0 ? values.join(",") : undefined;
  }, [filterParamPromotionType]);

  const { data: promotions, isLoading: isLoadingPromotions } =
    useGetAllPromotionsQuery({
      pageNum,
      pageSize,
      search,
      saleChannel: processedSaleChannel,
      applyDate: filterParamApplyDate,
      promotionType: processedPromotionType,
    });

  const isLoadingAll =
    isLoadingPromotionType ||
    isLoadingSaleChannel ||
    isLoadingBenefitTypes ||
    isLoadingPromotions;

  if (isLoadingAll) {
    return <div>Loading...</div>;
  }

  const handleShowDetail = (promotion: Promotion) => {
    router.push(
      `/sale/promotion-management/promotion-setting/${promotion.Id}?name=${encodeURIComponent(promotion.Name)}&type=${encodeURIComponent(promotion.PromotionType)}`
    );
  };
  const handleAddPromotion = () => {
    setMode("add");
    setSelectedPromotion(null);
    setIsModalOpen(true);
  };

  const handleEditPromotion = (data: Promotion) => {
    setSelectedPromotion(data);
    setMode("edit");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPromotion(null);
  };

  const handleDeleteConfirm = async () => {
    try {
      if (promotionToDelete?.Id) {
        const response = await deletePromotion({
          id: promotionToDelete.Id,
        }).unwrap();
        toast.success(response.message);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Có lỗi xảy ra khi xóa mã");
    } finally {
      setIsDeleteDialogOpen(false);
      setPromotionToDelete(null);
    }
  };

  const handleToggleStatus = async (
    promotion: Promotion,
    newStatus: string
  ) => {
    try {
      const response = await updateStatus({
        id: promotion.Id!,
        status: newStatus,
      }).unwrap();
      toast.success(response.message || "Cập nhật trạng thái thành công!");
    } catch (err: any) {
      toast.error(
        err?.data?.message || "Có lỗi xảy ra khi cập nhật trạng thái"
      );
    }
  };

  const columns = createColumns(
    pageNum,
    pageSize,
    promotionType!,
    saleChannel!,
    applyDate,
    benefitTypes!,
    (data: Promotion) => {
      setPromotionToDelete(data);
      setIsDeleteDialogOpen(true);
    },
    handleEditPromotion,
    handleToggleStatus,
    handleShowDetail
  );

  return (
    <>
      <PromotionListingContent
        promotions={promotions?.data || []}
        totalCodes={promotions?.total ?? 0}
        columns={columns}
        onAdd={handleAddPromotion}
      />
      <PromotionModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        mode={mode}
        promotionTypes={promotionType!}
        saleChannel={saleChannel!}
        benefitTypes={benefitTypes}
        promotion={selectedPromotion!}
      />

      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Xác nhận xóa"
        description={
          promotionToDelete ? (
            <>
              Bạn có chắc chắn muốn xóa khuyến mãi{" "}
              <strong>{promotionToDelete.Name}</strong>? Hành động này không thể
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
    </>
  );
}
