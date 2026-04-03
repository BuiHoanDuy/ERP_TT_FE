"use client";

import { useSearchParams } from "next/navigation";
import React, { useMemo, useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { toast } from "sonner";
import {
  useGetDiscountsQuery,
  useCreateDiscountMutation,
  useUpdateDiscountMutation,
  useDeleteDiscountMutation,
  useChangeDiscountStatusMutation,
} from "@/store/features/discount/discountApi";
import { DiscountData } from "@/types/discount";
import { useColumns } from "./discount-management-table/column";
import { CellAction } from "./discount-management-table/cell-action";
import { DiscountListingContent } from "./discount-management-listing-content";
import { CreateDiscountForm } from "./component/create-discount-form";
import { UpdateDiscountForm } from "./component/update-discount-form";
import { TimeRangeFilter } from "./discount-management-table/time-range-filter";
import {
  useGetDiscountStatusQuery,
  useGetDiscountTypeQuery,
} from "@/store/features/code/codeApi";
import { AlertModal } from "@/components/modal/alert-modal";

export const DiscountManagementListing = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [isInitialized, setIsInitialized] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState<DiscountData | null>(
    null
  );
  const [isUpdateConfirmModalOpen, setIsUpdateConfirmModalOpen] =
    useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isPauseModalOpen, setIsPauseModalOpen] = useState(false);
  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [actionDiscount, setActionDiscount] = useState<DiscountData | null>(
    null
  );

  const { data: discountStatusData } = useGetDiscountStatusQuery();
  const { data: discountTypeData } = useGetDiscountTypeQuery();
  const [createDiscount, { isLoading: isCreating }] =
    useCreateDiscountMutation();
  const [updateDiscount, { isLoading: isUpdating }] =
    useUpdateDiscountMutation();
  const [deleteDiscount, { isLoading: isDeleting }] =
    useDeleteDiscountMutation();
  const [changeDiscountStatus, { isLoading: isChangingStatus }] =
    useChangeDiscountStatusMutation();

  useEffect(() => {
    const hasParams = searchParams.toString() !== "";
    const reloadKey = "discount-reload-check";
    const wasReloaded = !sessionStorage.getItem(reloadKey);

    if (!isInitialized) {
      if (hasParams && wasReloaded) {
        setIsResetting(true);
        router.replace(window.location.pathname);
      }
      sessionStorage.setItem(reloadKey, "true");
      setIsInitialized(true);
    }

    return () => {
      sessionStorage.removeItem(reloadKey);
    };
  }, [router, searchParams, isInitialized]);

  useEffect(() => {
    if (isResetting && searchParams.toString() === "") {
      setIsResetting(false);
    }
  }, [searchParams, isResetting]);

  const urlParams = useMemo(() => {
    const sortParam = searchParams.get("sort");
    let sortBy = "";
    let sortDirection = "";

    if (sortParam) {
      try {
        const sortArray = JSON.parse(sortParam);
        if (Array.isArray(sortArray) && sortArray.length > 0) {
          const firstSort = sortArray[0];
          const columnToApiField: Record<string, string> = {
            name: "name",
            discountType: "discountType",
            productName: "productName",
            status: "status",
            discountValue: "discountValue",
            usageCount: "usageCount",
            minQuantity: "minQuantity",
            validFrom: "validFrom",
            validTo: "validTo",
            createdBy: "createdBy",
            description: "description",
          };
          sortBy = columnToApiField[firstSort.id] || firstSort.id;
          sortDirection = firstSort.desc ? "desc" : "asc";
        }
      } catch (error) {}
    }

    const statusParam = searchParams.get("status");
    const discountTypeParam = searchParams.get("discountType");

    const processMultipleFilter = (param: string | null) => {
      if (!param) return "";
      try {
        const parsed = JSON.parse(param);
        if (Array.isArray(parsed)) {
          return parsed.join(",");
        }
        return param;
      } catch {
        return param;
      }
    };

    return {
      pageNum: parseInt(searchParams.get("pageNum") || "1"),
      pageSize: parseInt(searchParams.get("pageSize") || "10"),
      search: searchParams.get("search") || "",
      sortBy: sortBy,
      sortDirection: sortDirection,
      searchBy: searchParams.get("searchBy") || "",
      status: processMultipleFilter(statusParam),
      validFrom: searchParams.get("validFrom") || "",
      validTo: searchParams.get("validTo") || "",
      discountType: processMultipleFilter(discountTypeParam),
      name: searchParams.get("name") || "",
    };
  }, [searchParams]);

  const {
    data: apiResponse,
    isLoading,
    error,
    refetch,
  } = useGetDiscountsQuery({
    pageNum: urlParams.pageNum,
    pageSize: urlParams.pageSize,
    search: urlParams.name || urlParams.search,
    sortBy: urlParams.sortBy,
    sortDirection: urlParams.sortDirection,
    searchBy: urlParams.searchBy,
    status: urlParams.status,
    validFrom: urlParams.validFrom,
    validTo: urlParams.validTo,
    discountType: urlParams.discountType,
  });

  const discounts: DiscountData[] = useMemo(() => {
    if (!apiResponse?.data) return [];

    return apiResponse.data.map((discount) => ({
      id: discount.id,
      name: discount.name,
      discountType: {
        name:
          discountTypeData?.data?.find(
            (type: any) => type.Code === discount.discountType
          )?.DisplayAs || "Chưa có loại chiết khấu",
        code: discount.discountType,
      },
      discountValue: discount.discountValue,
      usageCount: discount.usageCount,
      description: discount.description,
      minQuantity: discount.minQuantity,
      validFrom:
        discount.validFrom instanceof Date
          ? discount.validFrom.toISOString()
          : discount.validFrom,
      validTo:
        discount.validTo instanceof Date
          ? discount.validTo.toISOString()
          : discount.validTo,
      status: {
        name:
          discountStatusData?.data?.find(
            (status: any) => status.Code === discount.status
          )?.DisplayAs || "Chưa có trạng thái",
        code: discount.status,
      },
      note: discount.note,
      createdBy: discount.createdBy,
      createdOn:
        discount.createdOn instanceof Date
          ? discount.createdOn.toISOString()
          : discount.createdOn,
      modifiedBy: discount.modifiedBy,
      modifiedOn:
        discount.modifiedOn instanceof Date
          ? discount.modifiedOn.toISOString()
          : discount.modifiedOn,
      product: discount.product,
      productName: discount.product?.name || "Tất cả sản phẩm",
    }));
  }, [apiResponse, discountStatusData]);

  const totalDiscounts = apiResponse?.total || 0;

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleAdd = () => {
    setIsCreateModalOpen(true);
  };

  const handleEdit = (discount: DiscountData) => {
    setSelectedDiscount(discount);
    setIsUpdateModalOpen(true);
  };

  const handleDelete = (discount: DiscountData) => {
    setActionDiscount(discount);
    setIsDeleteModalOpen(true);
  };

  const handleApply = (discount: DiscountData) => {
    setActionDiscount(discount);
    setIsApplyModalOpen(true);
  };

  const handlePause = (discount: DiscountData) => {
    setActionDiscount(discount);
    setIsPauseModalOpen(true);
  };

  const handleActivate = (discount: DiscountData) => {
    setActionDiscount(discount);
    setIsActivateModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!actionDiscount) return;

    try {
      await deleteDiscount(actionDiscount.id).unwrap();
      toast.success("Xóa chiết khấu thành công!");
      setIsDeleteModalOpen(false);
      setActionDiscount(null);
      handleRefresh();
    } catch (error: any) {
      if (
        error?.data?.message?.includes("đã được sử dụng") ||
        error?.data?.message?.includes("already used") ||
        error?.status === 400
      ) {
        toast.error("Không thể xóa chiết khấu này vì đã được sử dụng!");
      } else {
        toast.error("Có lỗi xảy ra khi xóa chiết khấu!");
      }
    }
  };

  const handleConfirmUpdate = () => {
    setIsUpdateConfirmModalOpen(false);
    setIsUpdateModalOpen(true);
  };

  const handleConfirmApply = async () => {
    if (!actionDiscount) return;

    try {
      await changeDiscountStatus(actionDiscount.id).unwrap();
      toast.success("Áp dụng chiết khấu thành công!");
      setIsApplyModalOpen(false);
      setActionDiscount(null);
      handleRefresh();
    } catch (error) {
      toast.error("Có lỗi xảy ra khi áp dụng chiết khấu!");
    }
  };

  const handleConfirmPause = async () => {
    if (!actionDiscount) return;

    try {
      await changeDiscountStatus(actionDiscount.id).unwrap();
      toast.success("Ngưng hoạt động chiết khấu thành công!");
      setIsPauseModalOpen(false);
      setActionDiscount(null);
      handleRefresh();
    } catch (error) {
      toast.error("Có lỗi xảy ra khi ngưng hoạt động chiết khấu!");
    }
  };

  const handleConfirmActivate = async () => {
    if (!actionDiscount) return;

    try {
      await changeDiscountStatus(actionDiscount.id).unwrap();
      toast.success("Kích hoạt chiết khấu thành công!");
      setIsActivateModalOpen(false);
      setActionDiscount(null);
      handleRefresh();
    } catch (error) {
      toast.error("Có lỗi xảy ra khi kích hoạt chiết khấu!");
    }
  };

  const baseColumns = useColumns(urlParams.pageNum, urlParams.pageSize);

  const columns = useMemo(
    () =>
      baseColumns.map((col) => {
        if (col.id === "actions") {
          return {
            ...col,
            cell: ({ row }: any) => (
              <CellAction
                data={row.original}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onApply={handleApply}
                onPause={handlePause}
                onActivate={handleActivate}
              />
            ),
          };
        }
        return col;
      }),
    [
      baseColumns,
      handleEdit,
      handleDelete,
      handleApply,
      handlePause,
      handleActivate,
    ]
  );

  const normalizeDiscountType = (value: string) => {
    const upper = String(value || "").toUpperCase();
    return upper === "PERCENTAGE" ? "PERCENTAGE" : "FIXED_AMOUNT";
  };

  const handleCreateDiscount = async (data: any) => {
    try {
      await createDiscount({
        id: "",
        name: data.name,
        productId: data.applyTo,
        description: data.description,
        discountValue: Number(data.discountValue),
        discountType: normalizeDiscountType(data.discountType),
        minQuantity: data.minimumQuantity || 1,
        note: data.note || "",
        validFrom: dayjs(data.validFrom).format("YYYY-MM-DD"),
        validTo: dayjs(data.validTo).format("YYYY-MM-DD"),
        createdBy: data.createdBy,
        createdOn: new Date().toISOString(),
      }).unwrap();

      toast.success("Tạo chiết khấu thành công!");
      setIsCreateModalOpen(false);
      handleRefresh();
    } catch (error) {
      toast.error("Có lỗi xảy ra khi tạo chiết khấu!");
    }
  };

  const handleUpdateDiscount = async (data: any) => {
    if (!selectedDiscount) return;

    try {
      await updateDiscount({
        id: selectedDiscount.id,
        name: data.name,
        productId: data.applyTo,
        description: data.description,
        discountValue: Number(data.discountValue),
        discountType: normalizeDiscountType(data.discountType),
        minQuantity: data.minimumQuantity || 1,
        note: data.note || "",
        validFrom: dayjs(data.validFrom).format("YYYY-MM-DD"),
        validTo: dayjs(data.validTo).format("YYYY-MM-DD"),
        modifiedBy: data.modifiedBy,
      }).unwrap();

      toast.success("Cập nhật chiết khấu thành công!");
      setIsUpdateModalOpen(false);
      setSelectedDiscount(null);
      handleRefresh();
    } catch (error) {
      toast.error("Có lỗi xảy ra khi cập nhật chiết khấu!");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-red-500">
          <p className="text-sm">Có lỗi xảy ra khi tải dữ liệu</p>
        </div>
      </div>
    );
  }

  return (
    <div key={searchParams.toString()}>
      <TimeRangeFilter />

      <DiscountListingContent
        discounts={discounts}
        totalDiscounts={totalDiscounts}
        columns={columns}
        onAdd={handleAdd}
        onRefresh={handleRefresh}
      />

      <CreateDiscountForm
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateDiscount}
        isLoading={isCreating}
      />

      <AlertModal
        isOpen={isUpdateConfirmModalOpen}
        onClose={() => {
          setIsUpdateConfirmModalOpen(false);
          setSelectedDiscount(null);
        }}
        onConfirm={handleConfirmUpdate}
        loading={false}
        title="Xác nhận cập nhật chiết khấu"
        description={`Bạn có chắc chắn muốn cập nhật chiết khấu "${selectedDiscount?.name}"? 
            Lưu ý: Chỉ có thể cập nhật nếu chiết khấu chưa được sử dụng bởi người dùng hoặc đơn hàng nào.`}
      />
      {selectedDiscount && (
        <UpdateDiscountForm
          isOpen={isUpdateModalOpen}
          onClose={() => {
            setIsUpdateModalOpen(false);
            setSelectedDiscount(null);
          }}
          onSubmit={handleUpdateDiscount}
          discountData={selectedDiscount}
          isLoading={isUpdating}
        />
      )}

      <AlertModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setActionDiscount(null);
        }}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
        title="Xác nhận xóa chiết khấu"
        description={`Bạn có chắc chắn muốn xóa chiết khấu "${actionDiscount?.name}"?`}
      />

      <AlertModal
        isOpen={isApplyModalOpen}
        onClose={() => {
          setIsApplyModalOpen(false);
          setActionDiscount(null);
        }}
        onConfirm={handleConfirmApply}
        loading={isChangingStatus}
        title="Xác nhận áp dụng chiết khấu"
        description={`Bạn có chắc chắn muốn áp dụng chiết khấu "${actionDiscount?.name}"?`}
      />

      <AlertModal
        isOpen={isPauseModalOpen}
        onClose={() => {
          setIsPauseModalOpen(false);
          setActionDiscount(null);
        }}
        onConfirm={handleConfirmPause}
        loading={isChangingStatus}
        title="Xác nhận ngưng hoạt động"
        description={`Bạn có chắc chắn muốn ngưng hoạt động chiết khấu "${actionDiscount?.name}"?`}
      />

      <AlertModal
        isOpen={isActivateModalOpen}
        onClose={() => {
          setIsActivateModalOpen(false);
          setActionDiscount(null);
        }}
        onConfirm={handleConfirmActivate}
        loading={isChangingStatus}
        title="Xác nhận kích hoạt"
        description={`Bạn có chắc chắn muốn kích hoạt chiết khấu "${actionDiscount?.name}"?`}
      />
    </div>
  );
};
