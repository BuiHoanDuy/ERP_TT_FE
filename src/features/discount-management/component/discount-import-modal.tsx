"use client";

import {
  useImportDiscountDataMutation,
  useGetDiscountImportTemplateMutation,
} from "@/store/features/discount/discountApi";
import ImportModal from "../../../components/modal/import-modal";
import ImportResultTable from "./import-result-table-modal";
import type {
  DiscountImportResult,
  DiscountImportSummary,
} from "@/types/discountExcel";

interface DiscountImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function DiscountImportModal({
  isOpen,
  onClose,
  onSuccess,
}: DiscountImportModalProps) {
  const [importDiscount, { isLoading }] = useImportDiscountDataMutation();
  const [getTemplate, { isLoading: downloading }] =
    useGetDiscountImportTemplateMutation();

  return (
    <ImportModal<DiscountImportResult, DiscountImportSummary>
      isOpen={isOpen}
      onClose={onClose}
      onSuccess={onSuccess}
      title="Import dữ liệu chiết khấu"
      description="Tải lên file .csv hoặc .xlsx để nhập dữ liệu người dùng"
      templateFileName="discount_import_template.xlsx"
      templateDescription="File import phải đúng định dạng template hệ thống. File template có 2 sheet người dùng lưu ý!!!"
      importMutation={{
        mutateAsync: (formData: FormData) => importDiscount(formData).unwrap(),
        isLoading,
      }}
      getTemplateMutation={{
        mutateAsync: () => getTemplate().unwrap(),
        isLoading: downloading,
      }}
      ResultTableComponent={ImportResultTable}
    />
  );
}
