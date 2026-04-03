"use client";
import { NotificationTemplateListingContent } from "./notification-template-listing-content";
import { createColumns } from "./notification-template-table/columns";

import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import {
  useGetAllNotficationTemplateQuery,
  useDeleteNotificationTemplateMutation,
} from "@/store/features/notification/notificationApi";
import { NotificationTemplateRequest } from "@/types/notification";
import React, { useMemo, useCallback, useState } from "react";
import { NotificationTemplate } from "@/types/notification";
import { AlertModal } from "@/components/modal/alert-modal";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function NotificationTemplateListingPage() {
  const router = useRouter();
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));
  const [type] = useQueryState("type", parseAsString.withDefault(""));
  const [notiCategory] = useQueryState(
    "notiCategory",
    parseAsString.withDefault("")
  );
  const [language] = useQueryState("language", parseAsString.withDefault(""));
  const [nameFilter] = useQueryState("Name", parseAsString.withDefault(""));

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] =
    useState<NotificationTemplate | null>(null);

  const [deleteTemplate, { isLoading: isDeleting }] =
    useDeleteNotificationTemplateMutation();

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
          return { sortBy: "CreatedOn", sortDirection: "desc" };
        }
        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "CreatedOn", sortDirection: "desc" };
        }
        const { id, desc } = sortArray[0];
        return {
          sortBy: id,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "CreatedOn", sortDirection: "desc" };
      }
    },
    []
  );

  const processSearchParams = useCallback(() => {
    let finalSearch = search || undefined;

    if (nameFilter && nameFilter.trim()) {
      finalSearch = nameFilter.trim();
    } else if (search && search.trim()) {
      finalSearch = search.trim();
    }

    return { search: finalSearch };
  }, [search, nameFilter]);

  const { search: finalSearch } = useMemo(
    () => processSearchParams(),
    [processSearchParams]
  );

  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  const searchRequest = useMemo((): NotificationTemplateRequest => {
    const request: NotificationTemplateRequest = {
      pageNum,
      pageSize,
      search: finalSearch || undefined,
      sortBy,
      sortDirection,
      status: status || undefined,
      type: type || undefined,
      noticategory: notiCategory || undefined,
      language: language || undefined,
    };

    return request;
  }, [
    pageNum,
    pageSize,
    finalSearch,
    sortBy,
    sortDirection,
    status,
    type,
    notiCategory,
    language,
    nameFilter,
  ]);

  const { data: templatesResponse, refetch: refetchTemplates } =
    useGetAllNotficationTemplateQuery(searchRequest);

  const handleEdit = useCallback(
    (template: NotificationTemplate) => {
      router.push(
        `/system/notification-management/notification-template-management/edit/${template.Id}`
      );
    },
    [router]
  );

  const handleDelete = useCallback((template: NotificationTemplate) => {
    setTemplateToDelete(template);
    setDeleteConfirmOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!templateToDelete?.Id) {
      toast.error("Không thể xóa: Thiếu thông tin template");
      return;
    }

    try {
      const result = await deleteTemplate(templateToDelete.Id).unwrap();

      if (result.succeeded) {
        toast.success(result.message || "Xóa mẫu thông báo thành công");
        setDeleteConfirmOpen(false);
        setTemplateToDelete(null);
        refetchTemplates();
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi xóa mẫu thông báo");
      }
    } catch (error: any) {
      console.error("Delete template error:", error);
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        "Có lỗi xảy ra khi xóa mẫu thông báo";
      toast.error(errorMessage);
    }
  }, [templateToDelete, deleteTemplate, refetchTemplates]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteConfirmOpen(false);
    setTemplateToDelete(null);
  }, []);

  const handleAdd = useCallback(() => {
    router.push(
      "/system/notification-management/notification-template-management/add"
    );
  }, [router]);

  const columns = useMemo(
    () => createColumns(pageNum, pageSize, handleEdit, handleDelete),
    [pageNum, pageSize, handleEdit, handleDelete]
  );

  const deleteModalDescription = useMemo(() => {
    if (!templateToDelete)
      return "Bạn có chắc chắn muốn xóa template thông báo này không? Hành động này không thể hoàn tác.";

    return `Bạn có chắc chắn muốn xóa template "${templateToDelete.Name}" không? Hành động này không thể hoàn tác.`;
  }, [templateToDelete]);

  return (
    <div>
      <NotificationTemplateListingContent
        notificationTemplates={templatesResponse?.data || []}
        totalTemplates={templatesResponse?.total || 0}
        columns={columns}
        onAdd={handleAdd}
      />

      <AlertModal
        title="Xác nhận xóa template thông báo"
        description={deleteModalDescription}
        isOpen={deleteConfirmOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        loading={isDeleting}
      />
    </div>
  );
}
