"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { BaseEmployeePosition } from "@/types/employee-position";
import { EmployeePositionFormValues, employeePositionSchema } from "@/utils";
import { BaseEmployee } from "@/types/employee";
import { BaseEmployeeContract } from "@/types/employee-contract";
import { Position } from "@/types/position";
import { Department } from "@/types/department";
import { FormCombobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import dayjs from "dayjs";

interface EmployeePositionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: EmployeePositionFormValues) => void;
  initialData?: BaseEmployeePosition;
  title: string;
  apiError?: any;
  isLoading?: boolean;
  isUpdate?: boolean;
  employees?: BaseEmployee[];
  positions?: Position[];
  departments?: Department[];
  employeeContracts?: BaseEmployeeContract[];
}

export function EmployeePositionFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
  apiError,
  isLoading = false,
  isUpdate = false,
  employees = [],
  positions = [],
  departments = [],
  employeeContracts = [],
}: EmployeePositionFormModalProps) {
  const form = useForm<EmployeePositionFormValues>({
    resolver: zodResolver(employeePositionSchema),
    defaultValues: {
      employeeId: "",
      positionId: "",
      departmentId: "",
      managerId: "",
      buddyId: "",
      contractId: "",
      startDate: new Date(),
      endDate: undefined,
      isProbation: false,
      note: "",
    },
  });

  const prevApiErrorRef = useRef<any>(null);

  useEffect(() => {
    if (!apiError?.data) return;

    if (prevApiErrorRef.current !== apiError) {
      const isError =
        apiError?.data?.succeeded === false || apiError?.status >= 400;

      if (isError) {
        const message =
          apiError.data?.message ||
          (typeof apiError.data === "string" ? apiError.data : "Đã xảy ra lỗi");

        toast.error(message);
      }
      prevApiErrorRef.current = apiError;
    }
  }, [apiError]);

  useEffect(() => {
    if (!isOpen) return;

    prevApiErrorRef.current = null;

    if (initialData) {
      form.reset({
        employeeId: initialData.employeeId || "",
        positionId: initialData.positionId || "",
        departmentId: initialData.departmentId || "",
        managerId: initialData.managerId || "",
        buddyId: initialData.buddyId || "",
        contractId: initialData.contractId || "",
        startDate: initialData.startDate
          ? new Date(initialData.startDate)
          : new Date(),
        endDate: initialData.endDate
          ? new Date(initialData.endDate)
          : undefined,
        isProbation: initialData.isProbation || false,
        note: initialData.note || "",
      });
    } else {
      form.reset();
    }
  }, [isOpen, initialData, form]);

  // Auto-clear endDate if startDate moves after current endDate
  const watchStartDate = form.watch("startDate");
  const watchEndDate = form.watch("endDate");
  useEffect(() => {
    if (!watchStartDate || !watchEndDate) return;
    const start = dayjs(watchStartDate);
    const end = dayjs(watchEndDate);
    if (start.isAfter(end, "day")) {
      form.setValue("endDate", undefined);
    }
  }, [watchStartDate, watchEndDate, form]);

  // When selected employee changes, ensure manager/mentor don't equal the same employee
  const selectedEmployeeId = form.watch("employeeId");
  useEffect(() => {
    if (!selectedEmployeeId) return;
    const currentManagerId = form.getValues("managerId");
    if (currentManagerId && currentManagerId === selectedEmployeeId) {
      form.setValue("managerId", "");
    }
    const currentBuddyId = form.getValues("buddyId");
    if (currentBuddyId && currentBuddyId === selectedEmployeeId) {
      form.setValue("buddyId", "");
    }
  }, [selectedEmployeeId, form]);

  const filteredEmployeesForManager = employees.filter(
    (e) => e.id !== selectedEmployeeId
  );
  const filteredEmployeesForBuddy = employees.filter(
    (e) => e.id !== selectedEmployeeId
  );

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      showFooter={false}
      className="max-w-[800px] w-full"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4 w-full">
            <FormField
              control={form.control}
              name="employeeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Nhân viên <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <FormCombobox
                      value={field.value}
                      onChange={field.onChange}
                      options={employees.map((e) => ({
                        value: e.id,
                        label: `${e.fullName} - ${e.employeeCode}`,
                      }))}
                      placeholder="Chọn nhân viên"
                      searchPlaceholder="Tìm nhân viên"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="positionId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Chức danh <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <FormCombobox
                      value={field.value}
                      onChange={field.onChange}
                      options={positions.map((p) => ({
                        value: p.Id || "",
                        label: p.Title || "",
                      }))}
                      placeholder="Chọn chức danh"
                      searchPlaceholder="Tìm chức danh"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="departmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Phòng ban <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <FormCombobox
                      value={field.value}
                      onChange={field.onChange}
                      options={departments.map((d) => ({
                        value: d.id || "",
                        label: d.name || "",
                      }))}
                      placeholder="Chọn phòng ban"
                      searchPlaceholder="Tìm phòng ban"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="managerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Quản lý trực tiếp <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <FormCombobox
                      value={field.value}
                      onChange={field.onChange}
                      options={filteredEmployeesForManager.map((e) => ({
                        value: e.id,
                        label: `${e.fullName} - ${e.employeeCode}`,
                      }))}
                      placeholder="Chọn quản lý"
                      searchPlaceholder="Tìm quản lý"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contractId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hợp đồng liên kết</FormLabel>
                  <FormControl className="whitespace-normal break-words">
                    <FormCombobox
                      value={field.value || ""}
                      onChange={field.onChange}
                      options={employeeContracts.map((c) => ({
                        value: c.id || "",
                        label: `${c.contractNumber || ""} - ${c.contractDetails || ""}`,
                      }))}
                      placeholder="Chọn hợp đồng"
                      searchPlaceholder="Tìm hợp đồng"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="buddyId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Người hướng dẫn</FormLabel>
                  <FormControl>
                    <FormCombobox
                      value={field.value || ""}
                      onChange={field.onChange}
                      options={filteredEmployeesForBuddy.map((e) => ({
                        value: e.id,
                        label: `${e.fullName} - ${e.employeeCode}`,
                      }))}
                      placeholder="Chọn người hướng dẫn"
                      searchPlaceholder="Tìm người hướng dẫn"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>
                    Ngày bắt đầu <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl className="w-full">
                    <DatePicker
                      value={field.value ? dayjs(field.value).toDate() : null}
                      onChange={(date) => {
                        if (date) {
                          const endOfDay = dayjs(date).endOf("day").toDate();
                          field.onChange(endOfDay);
                        } else {
                          field.onChange(null);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Ngày kết thúc</FormLabel>
                  <FormControl className="w-full">
                    <DatePicker
                      value={field.value ? dayjs(field.value).toDate() : null}
                      onChange={(date) => {
                        if (date) {
                          const endOfDay = dayjs(date).endOf("day").toDate();
                          field.onChange(endOfDay);
                        } else {
                          field.onChange(null);
                        }
                      }}
                      disableDate={(date) => {
                        const start = form.getValues("startDate");
                        return start
                          ? dayjs(date).isBefore(dayjs(start), "day")
                          : false;
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isProbation"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Thời gian thử việc</FormLabel>
                  </div>
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="note"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ghi chú</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Nhập ghi chú"
                    className="resize-none"
                    rows={3}
                    maxLength={2000}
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
