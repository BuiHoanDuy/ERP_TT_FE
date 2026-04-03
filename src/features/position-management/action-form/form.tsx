"use client";

import React, { useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { z } from "zod";
import { Info } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import PageContainer from "@/components/layout/page-container";
import {
  useAddPositionMutation,
  useGetPositionByIdQuery,
  useUpdatePositionMutation,
} from "@/store/features/position/positionApi";
import { useRouter } from "next/navigation";
import {
  useGetManagementLevelQuery,
  useGetSalaryQuery,
  useGetWorkingLevelQuery,
  useGetWorkingTypeQuery,
} from "@/store/features/code/codeApi";
import { positionFormSchema } from "@/utils";
import { FullPosition } from "@/types/position";
import { FormCombobox } from "@/components/ui/combobox";

type PositionFormValues = z.infer<typeof positionFormSchema>;

interface PositionPageProps {
  mode: "add" | "edit";
  positionId?: string;
}

function mapFormValuesToFullPosition(values: PositionFormValues): FullPosition {
  return {
    Code: values.code,
    Title: values.title,
    JobPurpose: values.jobPurpose,
    Skills: values.skills,
    JobDescription: values.jobDescription,
    Responsibilities: values.responsibilities,
    Requirements: values.requirements,
    Qualifications: values.qualifications,
    Kpi: values.kpi,
    WorkingConditions: values.workingConditions,
    WorkingType: values.workingType,
    SalaryRange: values.salaryRange,
    WorkLevel: values.workLevel,
    SalaryStructureId: values.salaryStructureId,
    Authority: values.authority,
    Benefits: values.benefits,
    ManagementLevel: values.managementLevel,
    Notes: values.notes,
    Status: typeof values.status === "string" ? values.status : undefined,
    CreatedOn: new Date().toISOString(),
    CreatedBy: "system",
  };
}

export const PositionActionPage: React.FC<PositionPageProps> = ({
  mode,
  positionId,
}) => {
  const router = useRouter();
  const form = useForm<PositionFormValues>({
    resolver: zodResolver(positionFormSchema),
    defaultValues: {
      code: "",
      title: "",
      jobPurpose: "",
      skills: "",
      jobDescription: "",
      responsibilities: "",
      requirements: "",
      qualifications: "",
      kpi: "",
      workingConditions: "",
      workingType: "",
      salaryRange: "",
      workLevel: "",
      salaryStructureId: "",
      authority: "",
      benefits: "",
      managementLevel: "",
      notes: null,
      status: "ACT",
    },
  });
  const { data: workingType } = useGetWorkingTypeQuery();
  const { data: workingLevel } = useGetWorkingLevelQuery();
  const { data: managementLevel } = useGetManagementLevelQuery();
  const { data: salaryStructure } = useGetSalaryQuery();
  const { data: positionData } = useGetPositionByIdQuery(positionId ?? "", {
    skip: mode !== "edit" || !positionId,
  });

  const [addPosition] = useAddPositionMutation();
  const [updatePosition] = useUpdatePositionMutation();
  const { handleSubmit } = form;

  const title =
    mode === "add"
      ? "Thêm mới chức danh"
      : `Chỉnh sửa chức danh "${positionData?.Title}"`;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: PositionFormValues) => {
    try {
      setIsSubmitting(true);
      if (mode === "add") {
        const fullPosition = mapFormValuesToFullPosition(values);
        await addPosition({ body: fullPosition }).unwrap();
        toast.success("Thêm chức danh thành công");
      } else if (mode === "edit" && positionId) {
        const fullPosition = mapFormValuesToFullPosition(values);
        await updatePosition({ id: positionId, body: fullPosition }).unwrap();
        toast.success("Cập nhật chức danh thành công");
      }

      router.push("/personnel/organization-management/position-management");
    } catch (err: any) {
      toast.error(err?.data?.message || "Có lỗi xảy ra khi lưu chức danh");
    } finally {
      setIsSubmitting(false);
    }
  };

  const allDataReady =
    positionData &&
    workingType?.data &&
    workingLevel?.data &&
    managementLevel?.data &&
    salaryStructure?.data;
  useEffect(() => {
    if (allDataReady) {
      const formValues = {
        code: positionData.Code,
        title: positionData.Title || "",
        jobPurpose: positionData.JobPurpose || "",
        skills: positionData.Skills || "",
        jobDescription: positionData.JobDescription || "",
        responsibilities: positionData.Responsibilities || "",
        requirements: positionData.Requirements || "",
        qualifications: positionData.Qualifications || "",
        kpi: positionData.Kpi || "",
        workingConditions: positionData.WorkingConditions || "",
        workingType: positionData.WorkingType || "",
        salaryRange: positionData.SalaryRange || "",
        workLevel: positionData.WorkLevel || "",
        salaryStructureId: positionData.SalaryStructureId || "",
        authority: positionData.Authority || "",
        benefits: positionData.Benefits || "",
        managementLevel: positionData.ManagementLevel || "",
        notes: positionData.Notes ?? null,
        status: positionData.Status || "INA",
      };
      form.reset(formValues);
    }
  }, [allDataReady, form.reset]);

  return (
    <PageContainer>
      <div className="container mx-auto py-6">
        <h1 className="text-2xl font-bold">{title}</h1>
        <div className="bg-white p-6 w-full">
          <FormProvider {...form}>
            <Form {...form}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Thông tin cơ bản</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="code"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-2">
                              Mã chức danh
                              <span className="text-red-500">*</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                                  </TooltipTrigger>
                                  <TooltipContent
                                    side="right"
                                    className="max-w-xs bg-blue-100 text-gray-800 shadow-md"
                                  >
                                    <div className="w-35 h-35 flex items-center justify-center p-2">
                                      <p className="text-center text-sm">
                                        Phải bắt đầu và kết thúc bằng chữ hoặc
                                        số. Chỉ được chứa chữ cái không dấu, số,
                                        dấu gạch dưới (_), dấu chấm (.) và dấu
                                        gạch ngang (-).{" "}
                                      </p>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </FormLabel>
                            <FormControl>
                              <input
                                {...field}
                                className="w-full h-8 border rounded-md p-2 text-sm"
                                placeholder="Nhập mã chức danh"
                                maxLength={100}
                                value={field.value?.toUpperCase() || ""}
                                onChange={(e) =>
                                  field.onChange(e.target.value.toUpperCase())
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Tên chức danh{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <input
                                {...field}
                                className="w-full h-8 border rounded-md p-2 text-sm"
                                placeholder="Nhập tên chức danh"
                                maxLength={255}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="workingType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {" "}
                              Loại hình công việc{" "}
                              <span className="text-red-500">*</span>{" "}
                            </FormLabel>
                            <FormControl>
                              <FormCombobox
                                className="w-full"
                                value={field.value}
                                onChange={field.onChange}
                                options={
                                  workingType?.data?.map((item) => ({
                                    value: item.Code || "",
                                    label: item.Description || "",
                                  })) ?? []
                                }
                                placeholder="Chọn loại hình công việc"
                                searchPlaceholder="Tìm loại hình công việc"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="workLevel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Cấp độ công việc{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <FormCombobox
                                className="w-full"
                                value={field.value}
                                onChange={field.onChange}
                                options={
                                  workingLevel?.data?.map((item) => ({
                                    value: item.Code || "",
                                    label: item.Description || "",
                                  })) ?? []
                                }
                                placeholder="-- Chọn cấp độ công việc --"
                                searchPlaceholder="Tìm cấp độ công việc"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="salaryRange"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Khoảng lương đề xuất{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <input
                                {...field}
                                className="w-full h-8 border rounded-md p-2 text-sm"
                                placeholder="Nhập khoảng lương"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex items-end gap-4">
                        <div className="flex-1">
                          <FormField
                            control={form.control}
                            name="salaryStructureId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  Tên bảng lương{" "}
                                  <span className="text-red-500">*</span>
                                </FormLabel>
                                <FormControl>
                                  <FormCombobox
                                    className="w-full"
                                    value={field.value}
                                    onChange={field.onChange}
                                    options={
                                      salaryStructure?.data?.map((item) => ({
                                        value: item.Code || "",
                                        label: item.Description || "",
                                      })) ?? []
                                    }
                                    placeholder="-- Chọn bảng lương --"
                                    searchPlaceholder="Tìm bảng lương"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        {mode === "edit" && (
                          <div className="min-w-fit">
                            <FormField
                              control={form.control}
                              name="status"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="sr-only">
                                    Hoạt động
                                  </FormLabel>
                                  <FormControl>
                                    <div className="flex items-center gap-2 h-10">
                                      <span className="text-sm">Hoạt động</span>
                                      <Checkbox
                                        checked={field.value === "ACT"}
                                        onCheckedChange={(checked) =>
                                          field.onChange(
                                            checked ? "ACT" : "INA"
                                          )
                                        }
                                      />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Mô tả công việc</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="jobPurpose"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Mục tiêu công việc{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập mục tiêu công việc"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="jobDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Mô tả chi tiết{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập mô tả chi tiết"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="responsibilities"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Trách nhiệm chính{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập trách nhiệm chính"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="authority"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Quyền hạn chính{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập quyền hạn chính"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Yêu cầu & Kỹ năng</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="requirements"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Yêu cầu công việc{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập yêu cầu công việc"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="skills"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Kỹ năng cần thiết{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập kỹ năng cần thiết"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="qualifications"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Bằng cấp & chứng chỉ{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập bằng cấp & chứng chỉ"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="workingConditions"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Điều kiện làm việc{" "}
                              <span className="text-red-500">*</span>
                            </FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập điều kiện làm việc"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>KPI & Phúc lợi</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl">
                        <FormField
                          control={form.control}
                          name="kpi"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Chỉ số KPI{" "}
                                <span className="text-red-500">*</span>
                              </FormLabel>
                              <FormControl>
                                <textarea
                                  {...field}
                                  className="w-full h-15 border rounded p-2"
                                  placeholder="Nhập chỉ số KPI"
                                  maxLength={1000}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="benefits"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Phúc lợi <span className="text-red-500">*</span>
                              </FormLabel>
                              <FormControl>
                                <textarea
                                  {...field}
                                  className="w-full h-15 border rounded p-2"
                                  placeholder="Nhập phúc lợi"
                                  maxLength={1000}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Ghi chú khác</FormLabel>
                            <FormControl>
                              <textarea
                                {...field}
                                value={field.value ?? ""}
                                className="w-full h-15 border rounded p-2"
                                placeholder="Nhập ghi chú"
                                maxLength={1000}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </div>
                <div className="flex justify-end gap-4 mt-6">
                  <Button
                    variant="outline"
                    className="cursor-pointer"
                    type="button"
                    onClick={() =>
                      router.push(
                        "/personnel/organization-management/position-management"
                      )
                    }
                    disabled={isSubmitting}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    className="cursor-pointer"
                    disabled={isSubmitting}
                  >
                    Lưu
                  </Button>
                </div>
              </form>
            </Form>
          </FormProvider>
        </div>
      </div>
    </PageContainer>
  );
};
