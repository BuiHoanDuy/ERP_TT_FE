"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useMemo } from "react";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/ui/form-modal";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { DepartmentFormValues, departmentSchema } from "@/utils";
import { BaseEmployee } from "@/types/employee";
import { FormCombobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DepartmentData } from "@/types/department";
import { Info } from "lucide-react";

interface DepartmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: DepartmentFormValues) => void;
  initialData?: DepartmentData;
  title: string;
  apiError?: any;
  isLoading?: boolean;
  isUpdate?: boolean;
  employees?: BaseEmployee[];
  departments?: DepartmentData[];
  departmentTypes?: any[];
  parentDepartment?: DepartmentData;
  onSuccess?: () => void;
}

export function DepartmentFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
  apiError,
  isLoading = false,
  isUpdate = false,
  employees = [],
  departments = [],
  departmentTypes = [],
  parentDepartment,
  onSuccess,
}: DepartmentFormModalProps) {
  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      code: "",
      name: "",
      parentId: "",
      level: 1,
      departmentType: "",
      location: "",
      description: "",
      leaderId: "",
      status: "ACT",
    },
  });

  const prevApiErrorRef = useRef<any>(null);

  const parentDept = useMemo(() => {
    if (!isUpdate || !initialData?.parentId || !departments.length) return null;
    return departments.find((d) => d.id === initialData.parentId);
  }, [isUpdate, initialData?.parentId, departments]);

  // Disable departments that are children of the current department
  const filteredDepartments = useMemo(() => {
    if (!isUpdate || !initialData?.id || !departments.length) {
      return departments;
    }

    const findChildDepartments = (
      parentId: string,
      allDepts: DepartmentData[]
    ): string[] => {
      const children = allDepts.filter((d) => d.parentId === parentId);
      let childIds: string[] = [];

      children.forEach((child) => {
        childIds.push(child.id);
        childIds = childIds.concat(findChildDepartments(child.id, allDepts));
      });

      return childIds;
    };

    const childDepartmentIds = findChildDepartments(
      initialData.id,
      departments
    );

    const excludeIds = [initialData.id, ...childDepartmentIds];

    return departments.filter((d) => !excludeIds.includes(d.id));
  }, [isUpdate, initialData?.id, departments]);

  useEffect(() => {
    if (!apiError?.data) return;

    if (prevApiErrorRef.current !== apiError) {
      const isError =
        apiError?.data?.succeeded === false || apiError?.status >= 400;

      if (isError) {
        if (apiError.status === 400 && apiError.data?.errors) {
          const errors = apiError.data.errors;

          Object.keys(errors).forEach((fieldName) => {
            const fieldError = errors[fieldName]?.[0];
            if (fieldError) {
              form.setError(fieldName as keyof DepartmentFormValues, {
                type: "server",
                message: fieldError,
              });
            }
          });
        } else {
          const message =
            apiError.data?.message ||
            (typeof apiError.data === "string"
              ? apiError.data
              : "Đã xảy ra lỗi");

          toast.error(message);
        }
      }
      prevApiErrorRef.current = apiError;
    }
  }, [apiError, form]);

  useEffect(() => {
    if (!isOpen) return;

    prevApiErrorRef.current = null;

    if (initialData) {
      form.reset({
        code: initialData.code || "",
        name: initialData.name || "",
        parentId: initialData.parentId || "",
        level: initialData.level || 1,
        departmentType: initialData.departmentType || "",
        location: initialData.location || "",
        description: initialData.description || "",
        leaderId: initialData.leaderId || "",
        status: initialData.status || "ACT",
      });
    } else if (parentDepartment) {
      // For create with parent (when clicking "Add child" action)
      form.reset({
        code: parentDepartment.code + ".",
        name: "",
        parentId: parentDepartment.id,
        level: parentDepartment.level + 1,
        departmentType: "",
        location: "",
        description: "",
        leaderId: "",
        status: "ACT",
      });
    } else {
      // For create new department (when clicking "Add new" button)
      form.reset({
        code: "",
        name: "",
        parentId: "",
        level: 1,
        departmentType: "",
        location: "",
        description: "",
        leaderId: "",
        status: "ACT",
      });
    }
  }, [isOpen, initialData, parentDepartment, form]);

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handleSuccess = () => {
    form.reset();
    onSuccess?.();
    onClose();
  };

  const handleFormSubmit = async (data: DepartmentFormValues) => {
    try {
      await onSubmit(data);
      handleSuccess();
    } catch (error) {
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      showFooter={false}
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleFormSubmit)}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center">
                    Mã phòng ban{" "}
                    <span className="text-red-500 pl-1 pr-1"> * </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        className="max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
                      >
                        <div className="space-y-2">
                          <p className="font-semibold text-sm">
                            Quy tắc đặt mã phòng ban:
                          </p>
                          <ul className="text-xs space-y-1">
                            <li>
                              <strong>Level 1:</strong> Viết tắt tên chi nhánh
                              <br />
                              VD: Lái Thiêu → LT
                            </li>
                            <li>
                              <strong>Level 2:</strong> Viết tắt tên phòng và
                              tên chi nhánh ở trước
                              <br />
                              VD: LT.SALES
                            </li>
                            <li>
                              <strong>Level 3:</strong> Viết tắt tên bộ phận làm
                              việc
                              <br />
                              VD: LT.SALES.RET (Chi nhánh Lái Thiêu, Phòng Bán
                              hàng, Bộ phận Bán lẻ)
                            </li>
                          </ul>
                          <p className="text-xs">
                            Mã chỉ được chứa các ký tự <strong>A–Z</strong>,{" "}
                            <strong>0–9</strong>, dấu <strong>_</strong> hoặc{" "}
                            <strong>.</strong> hoặc <strong>-</strong>.<br />
                            Không được nhập dấu tiếng Việt, khoảng trắng hoặc ký
                            tự đặc biệt khác.
                          </p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value?.toUpperCase() || ""}
                      onChange={(e) =>
                        field.onChange(e.target.value.toUpperCase())
                      }
                      placeholder="Nhập mã phòng ban (VD: IT, HR.ADMIN)"
                      className="w-full"
                      maxLength={20}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Tên phòng ban <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập tên phòng ban"
                      className="w-full"
                      maxLength={200}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="parentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phòng ban cha</FormLabel>
                  <FormControl>
                    <FormCombobox
                      value={field.value || ""}
                      onChange={field.onChange}
                      options={filteredDepartments.map((d) => ({
                        value: d.id,
                        label: d.code + " - " + d.name,
                      }))}
                      placeholder="Chọn phòng ban cha"
                      searchPlaceholder="Tìm phòng ban"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="leaderId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Trưởng phòng <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <FormCombobox
                      value={field.value || ""}
                      onChange={field.onChange}
                      options={employees.map((e) => ({
                        value: e.id,
                        label: `${e.fullName} - ${e.employeeCode}`,
                      }))}
                      placeholder="Chọn trưởng phòng"
                      searchPlaceholder="Tìm nhân viên"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="departmentType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Loại phòng ban <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <FormCombobox
                      value={field.value || ""}
                      onChange={field.onChange}
                      options={departmentTypes.map((dt) => ({
                        value: dt.Code || "",
                        label: dt.Description || "",
                      }))}
                      placeholder="Chọn loại phòng ban"
                      searchPlaceholder="Tìm loại phòng ban"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Địa chỉ</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập vị trí"
                      className="w-full"
                      maxLength={200}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isUpdate && (
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center">
                      Trạng thái hoạt động{" "}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer ml-1" />
                        </TooltipTrigger>
                        <TooltipContent
                          side="right"
                          className="max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
                        >
                          <div className="space-y-2">
                            <p className="font-semibold text-sm">
                              ⚠️ Cảnh báo quan trọng:
                            </p>
                            <p className="text-xs">
                              Khi tắt trạng thái hoạt động của phòng ban này,{" "}
                              <strong>tất cả các phòng ban con</strong> và{" "}
                              <strong>
                                các chức danh của nhân viên trực thuộc
                              </strong>{" "}
                              sẽ không còn hoạt động.
                            </p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </FormLabel>
                    <FormControl>
                      <FormCombobox
                        value={field.value || ""}
                        onChange={field.onChange}
                        options={[
                          { value: "ACT", label: "Hoạt động" },
                          { value: "INA", label: "Không hoạt động" },
                        ]}
                        placeholder="Chọn trạng thái"
                        searchPlaceholder="Tìm trạng thái"
                        disabled={
                          isLoading ||
                          (isUpdate && parentDept?.status === "INA")
                        }
                      />
                    </FormControl>
                    {isUpdate && parentDept?.status === "INA" && (
                      <p className="text-sm text-orange-600">
                        Không thể thay đổi trạng thái vì phòng ban cha đang
                        không hoạt động
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mô tả chi tiết</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Nhập mô tả"
                    className="resize-none"
                    rows={3}
                    maxLength={2000}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? isUpdate
                  ? "Đang cập nhật"
                  : "Đang tạo"
                : isUpdate
                  ? "Cập nhật"
                  : "Lưu"}
            </Button>
          </div>
        </form>
      </Form>
    </FormModal>
  );
}
