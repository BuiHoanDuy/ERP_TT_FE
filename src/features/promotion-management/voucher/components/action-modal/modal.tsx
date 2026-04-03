"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { FormModal } from "@/components/ui/form-modal";
import { voucherSchema } from "@/utils/validation";
import { CreateVoucherBody, UpdateVoucherBody, Voucher } from "@/types/voucher";
import {
  useAddVoucherMutation,
  useUpdateVoucherMutation,
} from "@/store/features/voucher/voucherApi";
import dayjs from "dayjs";
import { DiscountType } from "@/constants/voucher";
import { FormCombobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { Textarea } from "@/components/ui/textarea";
import { useGetCustomersQuery } from "@/store/features/customer/customerApi";
import { Customer } from "@/types/customer";
import { Button } from "@/components/ui/button";
import { Info, Save, Trash2, X } from "lucide-react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { useGetCodesbyTypeQuery } from "@/store/features/code/codeApi";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@radix-ui/react-tooltip";

type VoucherFormValues = z.infer<typeof voucherSchema>;

interface VoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  voucher?: Voucher;
  allVouchers?: Voucher[];
}

export const VoucherModal: React.FC<VoucherModalProps> = ({
  isOpen,
  onClose,
  mode,
  voucher,
  allVouchers,
}) => {
  const form = useForm<VoucherFormValues>({
    resolver: zodResolver(voucherSchema),
    defaultValues: {
      code: "",
      discountType: "",
      description: "",
      forCustomerId: [],
      discountValue: 0,
      minOrderValue: 0,
      validFrom: new Date(),
      validTo: new Date(),
      maxUsage: 1,
    },
  });

  const [addVoucher] = useAddVoucherMutation();
  const [updateVoucher] = useUpdateVoucherMutation();
  const discountType = form.watch("discountType");

  const { data: discountTypeRes } = useGetCodesbyTypeQuery({
    type: "DiscountType",
  });

  const discountTypeOptions = useMemo(() => {
    return (
      discountTypeRes?.data?.map((d: any) => ({
        value: d.Code,
        label: DiscountType[d.Code as keyof typeof DiscountType] || d.Code,
      })) ?? []
    );
  }, [discountTypeRes]);

  const resetFormData = useCallback(() => {
    if (mode === "edit" && voucher) {
      form.reset({
        code: voucher.code || "",
        discountType: voucher.discountType || "",
        description: voucher.description || "",
        forCustomerId: voucher.forCustomerId || [],
        validFrom: voucher.validFrom ? new Date(voucher.validFrom) : new Date(),
        validTo: voucher.validTo ? new Date(voucher.validTo) : new Date(),
        discountValue: voucher.discountValue || 0,
        minOrderValue: voucher.minOrderValue || 0,
        maxUsage: voucher.maxUsage || 1,
      });
    } else {
      form.reset({
        code: "",
        discountType: "",
        description: "",
        forCustomerId: [],
        validFrom: new Date(),
        validTo: new Date(),
        discountValue: 0,
        minOrderValue: 0,
        maxUsage: 1,
      });
    }
  }, [mode, voucher, form]);

  const [pageNum, setPageNum] = useState(1);
  const pageSize = 10;

  const { data: customersRes, isFetching } = useGetCustomersQuery({
    pageNum,
    pageSize,
  });

  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    if (customersRes?.data) {
      setAllCustomers((prev) => {
        const newItems = customersRes.data.filter(
          (c: Customer) => !prev.some((p) => p.id === c.id)
        );
        return [...prev, ...newItems];
      });
    }
  }, [customersRes]);

  const customerById = useMemo(() => {
    const map = new Map<string, Customer>();
    allCustomers.forEach((c) => map.set(String(c.id), c));
    return map;
  }, [allCustomers]);

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  const handleSubmit = async (values: VoucherFormValues) => {
    try {
      if (mode === "add") {
        const codeExists = allVouchers?.some(
          (v) => v.code.toLowerCase() === values.code.trim().toLowerCase()
        );

        if (codeExists) {
          form.setError("code", {
            type: "manual",
            message: "Mã voucher đã tồn tại!",
          });
          return;
        }

        const createPayload: CreateVoucherBody = {
          code: values.code,
          discountType: values.discountType,
          description: values.description || "",
          forCustomerId: values.forCustomerId || [],
          discountValue: values.discountValue,
          minOrderValue: values.minOrderValue,
          validFrom: values.validFrom
            ? dayjs(values.validFrom).format("DD/MM/YYYY")
            : "",
          validTo: values.validTo
            ? dayjs(values.validTo).format("DD/MM/YYYY")
            : "",
          maxUsage: values.maxUsage || 1,
        };

        await addVoucher({ body: createPayload }).unwrap();
        toast.success("Thêm mới voucher thành công!");
        onClose();
      } else {
        const updatePayload: UpdateVoucherBody = {
          ...values,
          validFrom: values.validFrom
            ? dayjs(values.validFrom).format("DD/MM/YYYY")
            : undefined,
          validTo: values.validTo
            ? dayjs(values.validTo).format("DD/MM/YYYY")
            : undefined,
        };

        if (!voucher?.id) {
          toast.error("Thiếu Id voucher để cập nhật!");
          return;
        }

        await updateVoucher({
          id: voucher.id,
          body: updatePayload,
        }).unwrap();
        toast.success("Cập nhật voucher thành công!");
        onClose();
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Đã có lỗi xảy ra!");
    }
  };

  useEffect(() => {
    if (isOpen) {
      resetFormData();
    }
  }, [isOpen, resetFormData]);

  const handleDiscountValueChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    let value = Number(e.target.value);
    if (discountType === "PERCENTAGE") {
      if (value < 0) value = 0;
      if (value > 50) value = 50;
    } else if (discountType === "FIXED_AMOUNT" && value < 1) {
      value = 1;
    }
    form.setValue("discountValue", value);
  };

  const handleMinOrderValueChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = Number(e.target.value || 0);
    form.setValue("minOrderValue", value, { shouldValidate: true });
  };

  const handleMaxUsageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value || 0);
    form.setValue("maxUsage", value, { shouldValidate: true });
  };

  const [inputValue, setInputValue] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [tempSelected, setTempSelected] = useState<number[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const currentCustomerIds = form.watch("forCustomerId") || [];
    setSelected(currentCustomerIds);
    setTempSelected(currentCustomerIds);
  }, [form.watch("forCustomerId")]);

  const filtered = inputValue
    ? allCustomers.filter(
        (c) =>
          c.name.toLowerCase().includes(inputValue.toLowerCase()) &&
          !tempSelected.includes(Number(c.id))
      )
    : allCustomers.filter((c) => !tempSelected.includes(Number(c.id)));

  const handleTempSelected = (id: string) => {
    const numId = Number(id);
    if (!tempSelected.includes(numId)) {
      setTempSelected([...tempSelected, numId]);
    }
    setInputValue("");
  };

  useEffect(() => {
    if (isCustomerModalOpen) {
      setTempSelected(selected);
    }
  }, [isCustomerModalOpen, selected]);

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      <FormModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        title="Khách hàng"
        showFooter={false}
        className="max-w-2xl"
      >
        <div className="space-y-4 w-full relative mt-[-20px]">
          <div ref={wrapperRef}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder="Nhập khách hàng cần chọn"
              className="border-[1.25px] rounded-md border-gray-200 p-2 w-2/3 text-[15px]"
            />

            {showDropdown && filtered.length > 0 && (
              <ul
                className="absolute left-0 w-2/3 border bg-white max-h-40 overflow-y-auto z-10 p-2"
                onScroll={(e) => {
                  const target = e.currentTarget;
                  if (
                    !isFetching &&
                    target.scrollTop + target.clientHeight >=
                      target.scrollHeight - 10
                  ) {
                    setPageNum((prev) => prev + 1);
                  }
                }}
              >
                {filtered.map((c) => (
                  <li
                    key={c.id}
                    onClick={() => {
                      handleTempSelected(c.id);
                      setShowDropdown(false);
                    }}
                    className="p-2 hover:bg-gray-100 cursor-pointer"
                  >
                    <div>{c.name}</div>
                    <div className="text-gray-500 text-sm">{c.phoneNumber}</div>
                  </li>
                ))}
                {isFetching && <li className="p-2 text-center">Đang tải...</li>}
              </ul>
            )}
          </div>

          <div className="max-h-[300px] overflow-y-auto">
            <Table className="w-full mx-auto">
              <TableHeader>
                <TableRow className="bg-gray-100">
                  <TableHead className="w-30 text-center border border-gray-300">
                    Stt
                  </TableHead>
                  <TableHead className="text-center border border-gray-300">
                    Tên khách hàng
                  </TableHead>
                  <TableHead className="w-60 text-center border border-gray-300">
                    Số điện thoại
                  </TableHead>
                  <TableHead className="w-12 text-center border border-gray-300"></TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {tempSelected
                  .map((id) => customerById.get(String(id)))
                  .filter(Boolean)
                  .map((c, index) => (
                    <TableRow key={c!.id}>
                      <TableCell className="text-center border border-gray-300">
                        {index + 1}
                      </TableCell>
                      <TableCell className="text-center border border-gray-300">
                        {c!.name}
                      </TableCell>
                      <TableCell className="text-center border border-gray-300">
                        {c!.phoneNumber ?? ""}
                      </TableCell>
                      <TableCell className="text-center border border-gray-300">
                        <button
                          type="button"
                          onClick={() => {
                            const next = tempSelected.filter(
                              (x) => x !== Number(c!.id)
                            );
                            setTempSelected(next);
                          }}
                          className="text-red-500 hover:opacity-80"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end gap-2 mt-20">
            <Button
              variant="outline"
              onClick={() => setIsCustomerModalOpen(false)}
            >
              <X className="w-4 h-4 mr-1" /> Hủy
            </Button>
            <Button
              onClick={() => {
                setSelected(tempSelected);
                form.setValue("forCustomerId", tempSelected, {
                  shouldValidate: true,
                });
                setIsCustomerModalOpen(false);
              }}
            >
              <Save className="w-4 h-4 mr-1" /> Lưu
            </Button>
          </div>
        </div>
      </FormModal>
      <FormModal
        isOpen={isOpen && !isCustomerModalOpen}
        onClose={onClose}
        title={
          mode === "add"
            ? "Thêm mới voucher"
            : `Chỉnh sửa voucher "${voucher?.code}"`
        }
        className="max-w-3xl"
        onSubmit={form.handleSubmit(handleSubmit)}
      >
        <FormProvider {...form}>
          <Form {...form}>
            <form className="space-y-4 max-h-[70vh] overflow-y-auto px-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex gap-1">
                        Mã voucher <span className="text-red-500">*</span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                          </TooltipTrigger>
                          <TooltipContent
                            side="right"
                            sideOffset={6}
                            className="max-w-[190px] leading-tight p-3 rounded break-words bg-blue-100 text-gray-800 z-1"
                          >
                            Mã voucher chứa A-Z, 0-9, không chứa khoảng trắng,
                            ký tự đặc biệt
                          </TooltipContent>
                        </Tooltip>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          disabled={mode === "edit"}
                          className="w-full h-10 border rounded p-2"
                          placeholder="Nhập mã voucher"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name="discountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Hình thức voucher{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <FormCombobox
                          value={field.value}
                          onChange={field.onChange}
                          options={discountTypeOptions}
                          placeholder="Chọn hình thức voucher"
                          className="rounded"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name="forCustomerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Khách hàng <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <Input
                            readOnly
                            value={
                              (field.value?.length ?? 0) > 0
                                ? `${field.value.length} khách đã chọn`
                                : "Tất cả"
                            }
                            className="h-10 p-[8px] rounded"
                            onClick={() => setIsCustomerModalOpen(true)}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name="discountValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Giá trị voucher <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            {...field}
                            className="w-full h-10 pr-12 border rounded p-2"
                            placeholder="Nhập giá trị voucher"
                            numericOnly={true}
                            onChange={handleDiscountValueChange}
                          />
                          <span className="absolute inset-y-0 right-3 flex items-center text-gray-500 text-sm">
                            {discountType === "PERCENTAGE" ? "%" : "VNĐ"}
                          </span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="validFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="">
                        Thời gian bắt đầu{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl className="w-full rounded h-10">
                        <DatePicker
                          value={
                            field.value ? dayjs(field.value).toDate() : null
                          }
                          onChange={(date) => {
                            if (date) {
                              const endOfDay = dayjs(date)
                                .endOf("day")
                                .toDate();
                              field.onChange(endOfDay);
                            } else {
                              field.onChange(null);
                            }
                          }}
                          disableDate={(date) => {
                            const now = dayjs();
                            return now
                              ? dayjs(date).isBefore(dayjs(now), "day")
                              : false;
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name="minOrderValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Giá trị đơn hàng tối thiểu{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="w-full h-10 border rounded p-2"
                          placeholder="Nhập giá trị đơn hàng tối thiểu"
                          numericOnly={true}
                          onChange={handleMinOrderValueChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="validTo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Thời gian kết thúc{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl className="w-full rounded h-10">
                        <DatePicker
                          value={
                            field.value ? dayjs(field.value).toDate() : null
                          }
                          onChange={(date) => {
                            if (date) {
                              const endOfDay = dayjs(date)
                                .endOf("day")
                                .toDate();
                              field.onChange(endOfDay);
                            } else {
                              field.onChange(null);
                            }
                          }}
                          disableDate={(date) => {
                            const start = form.getValues("validFrom");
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
                  name="maxUsage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Số lượng voucher <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="w-full h-10 border rounded p-2"
                          placeholder="Nhập số lượng voucher"
                          numericOnly={true}
                          onChange={handleMaxUsageChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="mb-[10px]">
                    <FormLabel>
                      Mô tả <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Nhập mô tả"
                        className="resize-none"
                        rows={3}
                        maxLength={2000}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </FormProvider>
      </FormModal>
    </>
  );
};
