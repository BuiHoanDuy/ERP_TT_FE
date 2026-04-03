"use client";

import {
  useImportUsersMutation,
  useGetImportTemplateMutation,
} from "@/store/features/user/userApi";
import ImportModal from "@/components/modal/import-modal";
import ImportResultTable from "@/features/system/user-management/users/components/users-import-result-modal";
import type { UserImportResult, UserImportSummary } from "@/types/userExcel";

interface UserImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function UserImportModal({
  isOpen,
  onClose,
  onSuccess,
}: UserImportModalProps) {
  const [importUsers, { isLoading }] = useImportUsersMutation();
  const [getTemplate, { isLoading: downloading }] =
    useGetImportTemplateMutation();

  return (
    <ImportModal<UserImportResult, UserImportSummary>
      isOpen={isOpen}
      onClose={onClose}
      onSuccess={onSuccess}
      title="Import dữ liệu người dùng"
      description="Tải lên file .csv hoặc .xlsx để nhập dữ liệu người dùng"
      templateFileName="users_import_template.xlsx"
      templateDescription="File import phải đúng định dạng template hệ thống. File template có 2 sheet người dùng lưu ý!!!"
      importMutation={{
        mutateAsync: (formData: FormData) => importUsers(formData).unwrap(),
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
