"use client";

import React, { useCallback, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FormModal } from "@/components/ui/form-modal";
import { useForm, FormProvider, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  useAddCodeMutation,
  useUpdateCodeMutation,
} from "@/store/features/code/codeApi";
import { toast } from "sonner";
import {
  CodeResponse,
  CreateCodeBody,
  dataTypes,
  ModuleType,
} from "@/types/code";
import { z } from "zod";
import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { codeFormSchema } from "@/utils";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { DatePicker } from "../ui/date-picker";
import { STATUS } from "@/utils/constants";
export const statusCodes: ModuleType = {
  data: [
    {
      Id: "1",
      Name: "Active",
      Code: "ACT",
      Value: "ACT",
      Description: "Kích hoạt",
      DisplayAs: "Kích hoạt",
    },
    {
      Id: "2",
      Name: "Inactive",
      Code: "INA",
      Value: "INA",
      Description: "Vô hiệu hóa",
      DisplayAs: "Ngừng hoạt động",
    },
  ],
};

type CodeFormValues = z.infer<typeof codeFormSchema>;
interface CodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  code?: CodeResponse | null;
  onCodeUpdated: () => void;
  codeTypeId: string;
}

export const CodeModal: React.FC<CodeModalProps> = ({
  isOpen,
  onClose,
  mode,
  code,
  onCodeUpdated,
  codeTypeId,
}) => {
  const [addCode] = useAddCodeMutation();
  const [updateCode] = useUpdateCodeMutation();
  const form = useForm<CodeFormValues>({
    resolver: zodResolver(codeFormSchema),
    defaultValues: {
      code: "",
      displayAs: "",
      sequence: 1,
      pid: "",
      valueType: "string",
      value: "",
      description: "",
      canDelete: false,
      canEdit: false,
      status: STATUS.ACTIVE,
    },
  });
  const { handleSubmit, reset } = form;
  const getData = useCallback(() => {
    if (mode === "edit" && code) {
      reset({
        code: code.Code || "",
        displayAs: code.DisplayAs || "",
        sequence: code.Sequence || 1,
        pid: code.PId || "",
        valueType: code?.ValueType?.toLowerCase() || "",
        value: code.Value || "",
        description: code.Description || "",
        canDelete: code.CanDelete || false,
        canEdit: code.CanEdit || false,
        status: code.Status,
      });
    } else {
      reset({
        code: "",
        displayAs: "",
        sequence: 1,
        pid: "",
        valueType: "string",
        value: "",
        description: "",
        canDelete: false,
        canEdit: false,
        status: STATUS.ACTIVE,
      });
    }
  }, [mode, code, reset]);

  useEffect(() => {
    if (isOpen) {
      getData();
    }
  }, [isOpen, getData]);

  const onSubmit = async (values: CodeFormValues) => {
    if (codeTypeId)
      try {
        const payload: CreateCodeBody = {
          Code: values.code!,
          CodeTypeId: codeTypeId,
          Value: values.value?.toString(),
          Description: values.description!,
          CanDelete: values.canDelete,
          CanEdit: values.canEdit,
          DisplayAs: values.displayAs,
          PId: values.pid || null,
          ValueType: values.valueType?.toUpperCase() || "",
          Sequence: values.sequence,
          Status: values.status,
        };
        if (mode === "add") {
          await addCode({ body: payload }).unwrap();
          toast.success("Thêm mã thành công");
        } else if (mode === "edit" && code?.Id) {
          await updateCode({ codeId: code.Id, body: payload }).unwrap();
          toast.success("Cập nhật mã thành công");
        }
        reset();
        onCodeUpdated();
        onClose();
      } catch (err: any) {
        toast.error(err?.data?.message || "Có lỗi xảy ra khi lưu mã");
      }
  };

  useEffect(() => {
    if (mode === "add") {
      form.setValue("sequence", 1, { shouldValidate: true });
      form.setValue("status", STATUS.ACTIVE, { shouldValidate: true });
    }
  }, [form, mode]);

  const renderValueInput = (field: any, valueType?: string, props?: any) => {
    switch (valueType) {
      case "number":
        return (
          <Input
            {...field}
            {...props}
            type="number"
            placeholder="Nhập số (VD: 123.45)"
            value={field.value ?? ""}
            className="w-full border rounded p-2"
            onChange={(e) => {
              const val = e.target.value;
              field.onChange(val === "" ? null : String(val));
            }}
          />
        );

      case "boolean":
        return (
          <Switch
            checked={field.value === true || field.value === "true"}
            onCheckedChange={(checked) => field.onChange(checked)}
          />
        );

      case "date":
        return (
          <DatePicker
            value={field.value ? new Date(field.value) : undefined}
            onChange={(date) =>
              field.onChange(date ? date.toISOString().split("T")[0] : "")
            }
            placeholder="Chọn ngày"
            className="w-full border rounded p-2"
          />
        );

      case "timestamp":
        return (
          <Input
            {...field}
            type="datetime-local"
            className="w-full border rounded p-2"
            value={field.value ?? ""}
            onChange={(e) => field.onChange(e.target.value || null)}
          />
        );

      case "uuid":
        return (
          <Input
            {...field}
            {...props}
            type="text"
            value={field.value ?? ""}
            placeholder="VD: 123e4567-e89b-12d3-a456-426614174000"
            className="w-full border rounded p-2"
            onChange={(e) => field.onChange(e.target.value)}
          />
        );

      case "string":
        return (
          <Input
            {...field}
            {...props}
            type="text"
            value={field.value ?? ""}
            className="w-full border rounded p-2"
            placeholder="Nhập chuỗi ký tự"
            onChange={(e) => field.onChange(e.target.value)}
          />
        );

      case "text":
        return (
          <Textarea
            {...field}
            {...props}
            value={field.value ?? ""}
            placeholder="Nhập chuỗi văn bản"
            className="resize-y"
            onChange={(e) => field.onChange(e.target.value)}
          />
        );

      case "bytea":
        return (
          <Input
            {...field}
            {...props}
            type="text"
            value={field.value ?? ""}
            placeholder="Nhập dữ liệu nhị phân"
            className="w-full h-9 border rounded p-2"
            onChange={(e) => field.onChange(e.target.value)}
          />
        );
      default:
        return (
          <Input
            {...field}
            {...props}
            type="text"
            value={field.value ?? ""}
            placeholder="Nhập giá trị"
            onChange={(e) => field.onChange(e.target.value)}
          />
        );
    }
  };
  const valueType = useWatch({
    control: form.control,
    name: "valueType",
    defaultValue: "string",
  });
  const title = mode === "add" ? "Thêm mới mã" : `Chỉnh sửa mã "${code?.Code}"`;
  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormProvider {...form}>
        <Form {...form}>
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      Mã danh mục <span className="text-red-500">*</span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-4 w-4 text-blue-500 cursor-pointer" />
                          </TooltipTrigger>
                          <TooltipContent
                            side="right"
                            className="rounded bg-blue-100 text-gray-800 shadow-md py-4"
                          >
                            <div className="w-35 h-35 flex items-center justify-center p-2">
                              <p className="text-center text-sm">
                                Mã danh mục phải bắt đầu và kết thúc bằng chữ
                                hoặc số. Chỉ được chứa chữ cái không dấu, số,
                                dấu gạch dưới (_), dấu chấm (.) và dấu gạch
                                ngang (-).
                              </p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className="w-full h-10 border rounded p-2"
                        placeholder="Nhập mã danh mục"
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

              {/* Tên hiển thị */}
              <FormField
                control={form.control}
                name="displayAs"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      Tên hiển thị<span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className="w-full border rounded p-2"
                        placeholder="Nhập tên hiển thị"
                        maxLength={255}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Thứ tự */}
              {mode === "edit" && (
                <>
                  {" "}
                  <FormField
                    control={form.control}
                    name="sequence"
                    render={({ fieldState }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          Thứ tự<span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            placeholder="Nhập thứ tự"
                            className={`w-full h-10 border rounded p-2 ${
                              fieldState.error
                                ? "border-red-500 focus:border-red-500"
                                : ""
                            }`}
                            autoComplete="off"
                            value={form.watch("sequence") || ""}
                            onKeyDown={(e) => {
                              const allowed = [
                                "Backspace",
                                "Delete",
                                "Tab",
                                "Escape",
                                "Enter",
                                "ArrowLeft",
                                "ArrowRight",
                                "Home",
                                "End",
                              ];
                              if (
                                allowed.includes(e.key) ||
                                e.ctrlKey ||
                                e.metaKey
                              )
                                return;
                              if (!/^\d$/.test(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            onBeforeInput={(e: any) => {
                              if (e.data && /\D/.test(e.data)) {
                                e.preventDefault();
                              }
                            }}
                            onPaste={(e) => {
                              const text = e.clipboardData.getData("text");
                              const sanitized = text.replace(/\D+/g, "");
                              e.preventDefault();
                              const target = e.target as HTMLInputElement;
                              const start =
                                target.selectionStart ?? target.value.length;
                              const end =
                                target.selectionEnd ?? target.value.length;
                              const newValue =
                                target.value.slice(0, start) +
                                sanitized +
                                target.value.slice(end);
                              const numericValue =
                                newValue === ""
                                  ? 0
                                  : parseInt(newValue, 10) || 0;
                              form.setValue("sequence", numericValue, {
                                shouldDirty: true,
                              });
                              if (numericValue > 0) {
                                form.clearErrors("sequence");
                              }
                            }}
                            onChange={(e) => {
                              const sanitized = e.target.value.replace(
                                /\D+/g,
                                ""
                              );
                              if (sanitized !== e.target.value) {
                                e.target.value = sanitized;
                              }
                              const numericValue =
                                sanitized === ""
                                  ? 0
                                  : parseInt(sanitized, 10) || 0;
                              form.setValue("sequence", numericValue, {
                                shouldDirty: true,
                              });
                              if (numericValue > 0) {
                                form.clearErrors("sequence");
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
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          Trạng thái
                        </FormLabel>
                        <FormControl>
                          <Select
                            value={field.value}
                            onValueChange={(value) =>
                              field.onChange(value, { shouldValidate: true })
                            }
                          >
                            <SelectTrigger className="w-full data-[size=default]:h-10">
                              <SelectValue placeholder="Chọn trạng thái" />
                            </SelectTrigger>
                            <SelectContent>
                              {statusCodes?.data?.map((item) => (
                                <SelectItem key={item.Code} value={item.Value}>
                                  {item.DisplayAs}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {/* Kiểu giá trị */}
              <FormField
                control={form.control}
                name="valueType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      Kiểu giá trị
                    </FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={(value) =>
                          field.onChange(value, { shouldValidate: true })
                        }
                      >
                        <SelectTrigger className="w-full data-[size=default]:h-10">
                          <SelectValue placeholder="Chọn kiểu giá trị" />
                        </SelectTrigger>
                        <SelectContent>
                          {dataTypes.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      Giá trị
                    </FormLabel>
                    <FormControl>
                      {renderValueInput(field, valueType, {
                        disabled: !valueType,
                      })}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Mô tả */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    Mô tả<span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      className="w-full h-20 border rounded p-2"
                      placeholder="Nhập mô tả"
                      maxLength={255}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Checkbox "Cho phép xóa" và "Cho phép sửa" */}
            <div className="flex items-center gap-6">
              <FormField
                control={form.control}
                name="canDelete"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-3">
                    <FormLabel className="flex items-center gap-2">
                      Cho phép xóa
                    </FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="canEdit"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-3">
                    <FormLabel className="flex items-center gap-2">
                      Cho phép sửa
                    </FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </form>
        </Form>
      </FormProvider>
    </FormModal>
  );
};
