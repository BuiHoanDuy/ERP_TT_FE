"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { FormProvider, useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  useCreateNotificationTemplateLanguageMutation,
  useGetAllNotficationTemplateQuery,
  useGetLanguageOptionsQuery,
} from "@/store/features/notification/notificationApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Plus } from "lucide-react";
import {
  templateSchema,
  NotificationContentForm,
  NoteForm,
  FormActions,
} from "@/features/system/notification-management/notification-template/components/shared-component";
import PageContainer from "@/components/layout/page-container";

const extendedTemplateSchema = templateSchema.extend({
  baseTemplateId: z.string().min(1, "Bắt buộc chọn thông báo gốc"),
  language: z.string().min(1, "Bắt buộc chọn ngôn ngữ"),
});

type TemplateForm = z.infer<typeof extendedTemplateSchema>;

export default function AddNotificationTemplatePage() {
  const router = useRouter();
  const [createTemplate, { isLoading: isCreating }] =
    useCreateNotificationTemplateLanguageMutation();

  const { data: templatesResponse, isLoading: isLoadingTemplates } =
    useGetAllNotficationTemplateQuery({
      pageNum: 1,
      pageSize: 1000,
      sortBy: "CreatedOn",
      sortDirection: "desc",
    });

  const {
    data: allLanguages = [],
    isLoading: isLoadingLanguages,
    isSuccess: isLanguagesSuccess,
  } = useGetLanguageOptionsQuery();

  const methods = useForm<TemplateForm>({
    resolver: zodResolver(extendedTemplateSchema),
    defaultValues: {
      baseTemplateId: "",
      language: "",
      note: "",
      subject: "",
      body: "",
    },
  });

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
    setFocus,
    setError,
  } = methods;

  const watchedBaseTemplateId = watch("baseTemplateId");

  const baseTemplates = useMemo(() => {
    if (!templatesResponse?.data) return [];

    const uniqueTemplates = new Map();
    templatesResponse.data.forEach((template) => {
      const key = template.Name;
      if (key && !uniqueTemplates.has(key)) {
        uniqueTemplates.set(key, {
          id: template.Id,
          type: template.Type,
          category: template.NotiCategory,
          name: template.Name,
          displayName:
            template.Name || `${template.Type} - ${template.NotiCategory}`,
        });
      }
    });

    return Array.from(uniqueTemplates.values());
  }, [templatesResponse]);

  const selectedTemplate = useMemo(() => {
    return baseTemplates.find((t) => t.id === watchedBaseTemplateId);
  }, [baseTemplates, watchedBaseTemplateId]);

  const availableLanguages = useMemo(() => {
    if (!selectedTemplate || !templatesResponse?.data || !allLanguages.length) {
      return allLanguages;
    }

    const existingLanguages = templatesResponse.data
      .filter(
        (template) =>
          template.Name === selectedTemplate.name && template.Status !== "DEL"
      )
      .map((template) => template.Language)
      .filter(Boolean);

    return allLanguages.filter(
      (lang) => !existingLanguages.includes(lang.value)
    );
  }, [selectedTemplate, templatesResponse, allLanguages]);

  useEffect(() => {
    const currentLanguage = watch("language");
    if (
      currentLanguage &&
      !availableLanguages.find((l) => l.value === currentLanguage)
    ) {
      setValue("language", "");
    }
  }, [watchedBaseTemplateId, availableLanguages, setValue, watch]);

  const onSubmit = async (data: TemplateForm) => {
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0] as keyof TemplateForm;
      setFocus(firstErrorField);
      toast.error(
        errors[firstErrorField]?.message ||
          "Vui lòng kiểm tra lại các trường nhập liệu"
      );
      return;
    }

    if (!selectedTemplate) {
      setError("baseTemplateId", {
        message: "Không tìm thấy thông báo gốc được chọn",
      });
      setFocus("baseTemplateId");
      toast.error("Không tìm thấy thông báo gốc được chọn");
      return;
    }

    const payload = {
      Id: data.baseTemplateId,
      Name:
        selectedTemplate.name ||
        `${selectedTemplate.type} - ${selectedTemplate.category}`,
      Type: selectedTemplate.type,
      NotiCategory: selectedTemplate.category,
      Subject: data.subject,
      Body: data.body,
      Language: data.language,
      IsHtml: true,
      Status: "ACT" as const,
      CreatedBy: "system",
      CreatedOn: new Date(),
      Note: data.note || "",
      IsDefault: false,
    };

    try {
      const result = await createTemplate(payload).unwrap();

      if (result.succeeded) {
        toast.success(result.message || "Tạo mẫu thông báo thành công");
        router.push(
          "/system/notification-management/notification-template-management"
        );
      } else {
        toast.error(result.message || "Có lỗi xảy ra khi tạo mẫu thông báo");
      }
    } catch (error: any) {
      toast.error(
        error?.data?.message || "Có lỗi xảy ra khi tạo mẫu thông báo"
      );
    }
  };

  if (isLoadingTemplates || isLoadingLanguages) {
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
              <Plus className="w-6 h-6" />
              Thêm mới mẫu thông báo
            </h1>
          </div>
        </div>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Thông tin cơ bản</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700 uppercase">
                        CHỌN THÔNG BÁO GỐC *
                      </Label>
                      <Controller
                        name="baseTemplateId"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger
                              className={
                                errors.baseTemplateId ? "border-red-500" : ""
                              }
                            >
                              <SelectValue placeholder="Chọn loại thông báo..." />
                            </SelectTrigger>
                            <SelectContent>
                              {baseTemplates.map((template) => (
                                <SelectItem
                                  key={template.id}
                                  value={template.id}
                                >
                                  {template.displayName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.baseTemplateId && (
                        <p className="text-red-500 text-sm">
                          {errors.baseTemplateId.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700 uppercase">
                        CHỌN NGÔN NGỮ *
                      </Label>
                      <Controller
                        name="language"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={
                              !watchedBaseTemplateId || isLoadingLanguages
                            }
                          >
                            <SelectTrigger
                              className={
                                errors.language ? "border-red-500" : ""
                              }
                            >
                              <SelectValue placeholder="Chọn ngôn ngữ..." />
                            </SelectTrigger>
                            <SelectContent>
                              {availableLanguages.map((language) => (
                                <SelectItem
                                  key={language.value}
                                  value={language.value}
                                >
                                  {language.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.language && (
                        <p className="text-red-500 text-sm">
                          {errors.language.message}
                        </p>
                      )}
                      {isLanguagesSuccess &&
                        availableLanguages.length === 0 &&
                        selectedTemplate && (
                          <p className="text-amber-600 text-sm">
                            Tất cả ngôn ngữ đã được tạo cho mẫu thông báo &quot;
                            {selectedTemplate.name}&quot;
                          </p>
                        )}
                      {isLoadingLanguages && selectedTemplate && (
                        <p className="text-gray-500 text-sm">
                          Đang tải danh sách ngôn ngữ khả dụng...
                        </p>
                      )}
                    </div>

                    <NoteForm />
                  </CardContent>
                </Card>
              </div>

              <div className="xl:col-span-2">
                <NotificationContentForm />
              </div>
            </div>

            <FormActions isSubmitting={isCreating} submitLabel="Tạo mới" />
          </form>
        </FormProvider>
      </div>
    </PageContainer>
  );
}
