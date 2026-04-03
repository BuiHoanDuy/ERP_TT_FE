"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  useUpdateNotificationTemplateLanguageMutation,
  useGetAllNotficationTemplateQuery,
} from "@/store/features/notification/notificationApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { NotificationTemplate } from "@/types/notification";
import {
  templateSchema,
  NotificationContentForm,
  NoteForm,
  FormActions,
} from "@/features/system/notification-management/notification-template/components/shared-component";
import PageContainer from "@/components/layout/page-container";
import { Edit } from "lucide-react";

type EditTemplateForm = z.infer<typeof templateSchema>;

export default function EditNotificationTemplatePage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.id as string;

  const [updateTemplate, { isLoading: isUpdating }] =
    useUpdateNotificationTemplateLanguageMutation();
  const [template, setTemplate] = useState<NotificationTemplate | null>(null);

  const { data: templatesResponse } = useGetAllNotficationTemplateQuery({
    pageNum: 1,
    pageSize: 1000,
    sortBy: "CreatedOn",
    sortDirection: "desc",
  });

  const methods = useForm<EditTemplateForm>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      note: "",
      subject: "",
      body: "",
    },
  });

  const {
    handleSubmit,
    setValue,
    setFocus,
    formState: { errors },
  } = methods;

  useEffect(() => {
    if (templatesResponse?.data && templateId) {
      const foundTemplate = templatesResponse.data.find(
        (t) => t.Id === templateId
      );
      if (foundTemplate) {
        setTemplate(foundTemplate);
        setValue("note", foundTemplate.Note || "");
        setValue("subject", foundTemplate.Subject || "");
        setValue("body", foundTemplate.Body || "");
      } else {
        toast.error("Không tìm thấy mẫu thông báo");
        router.push(
          "/system/notification-management/notification-template-management"
        );
      }
    }
  }, [templatesResponse, templateId, setValue, router]);

  const onSubmit = async (data: EditTemplateForm) => {
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0] as keyof EditTemplateForm;
      setFocus(firstErrorField);
      toast.error(
        errors[firstErrorField]?.message ||
          "Vui lòng kiểm tra lại các trường nhập liệu"
      );
      return;
    }

    if (!template?.Id) {
      toast.error("Không tìm thấy thông tin template để cập nhật");
      return;
    }

    const payload = {
      Subject: data.subject,
      Body: data.body,
      Language: template.Language,
      IsHtml: true,
      Note: data.note || "",
    };

    try {
      const result = await updateTemplate({
        id: template.Id,
        data: payload,
      }).unwrap();

      if (result.succeeded) {
        toast.success(result.message || "Cập nhật mẫu thông báo thành công");
        router.push(
          "/system/notification-management/notification-template-management"
        );
      } else {
        toast.error(
          result.message || "Có lỗi xảy ra khi cập nhật mẫu thông báo"
        );
      }
    } catch (error: any) {
      toast.error(
        error?.data?.message || "Có lỗi xảy ra khi cập nhật mẫu thông báo"
      );
    }
  };

  if (!template) {
    return (
      <PageContainer>
        <Spinner />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Edit className="w-6 h-6" />
              Cập nhật mẫu thông báo
            </h1>
          </div>
        </div>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Thông tin mẫu thông báo
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <Label className="text-xs text-gray-600 font-medium">
                          TÊN MẪU:
                        </Label>
                        <p className="text-sm font-semibold text-gray-800 mt-1">
                          {template.Name}
                        </p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-600 font-medium">
                          PHÂN LOẠI:
                        </Label>
                        <p className="text-sm font-semibold text-gray-800 mt-1">
                          {template.TypeDisplayAs || template.Type}
                        </p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-600 font-medium">
                          LOẠI THÔNG BÁO:
                        </Label>
                        <p className="text-sm font-semibold text-gray-800 mt-1">
                          {template.CategoryDisplayAs || template.NotiCategory}
                        </p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-600 font-medium">
                          NGÔN NGỮ:
                        </Label>
                        <p className="text-sm font-semibold text-gray-800 mt-1">
                          {template.DisplayAs || template.Language}
                        </p>
                      </div>
                    </div>
                    <NoteForm />
                  </CardContent>
                </Card>
              </div>

              <div className="xl:col-span-2">
                <NotificationContentForm />
              </div>
            </div>

            <FormActions isSubmitting={isUpdating} submitLabel="Cập nhật" />
          </form>
        </FormProvider>
      </div>
    </PageContainer>
  );
}
