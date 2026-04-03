"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormModal } from "@/components/ui/form-modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { useCreateProductPriceMutation } from "@/store/features/productPrice/productPriceApi";
import { useGetAllCodeQuery } from "@/store/features/code/codeApi";
import dayjs from "dayjs";

const CODETYPE_APPLY_FOR = "1000000279";
const CODETYPE_CURRENCY = "1000002560";

const TAX_RATE_OPTIONS = [
  { value: 0, label: "0%" },
  { value: 5, label: "5%" },
  { value: 8, label: "8%" },
  { value: 10, label: "10%" },
];

const priceFormSchema = z
  .object({
    productName: z.string().optional(),
    unitPriceBT: z.union([z.number(), z.undefined()]).optional(),
    unitPriceAT: z.union([z.number(), z.undefined()]).optional(),
    taxRate: z
      .number({ invalid_type_error: "Giá trị không hợp lệ" })
      .min(0, "Thuế suất phải lớn hơn hoặc bằng 0")
      .max(100, "Thuế suất không vượt quá 100"),
    description: z.string().optional(),
    currency: z.string().min(1, "Tiền tệ là bắt buộc"),
    applyDate: z
      .union([
        z
          .date({
            required_error: "Ngày áp dụng là bắt buộc",
            invalid_type_error: "Ngày không hợp lệ",
          })
          .refine(
            (date) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              return date >= today;
            },
            {
              message: "Ngày áp dụng phải từ hôm nay trở đi",
            }
          ),
        z.undefined(),
      ])
      .refine(
        (date) => {
          return date !== undefined;
        },
        {
          message: "Ngày áp dụng là bắt buộc",
        }
      ),
    applyFor: z.string().min(1, "Áp dụng cho là bắt buộc"),
  })
  .refine(
    (v) => {
      const hasBT =
        v.unitPriceBT !== undefined &&
        v.unitPriceBT !== null &&
        typeof v.unitPriceBT === "number" &&
        !isNaN(v.unitPriceBT);
      const hasAT =
        v.unitPriceAT !== undefined &&
        v.unitPriceAT !== null &&
        typeof v.unitPriceAT === "number" &&
        !isNaN(v.unitPriceAT);
      return hasBT || hasAT;
    },
    {
      message: "Vui lòng nhập giá chưa bao gồm thuế hoặc giá đã bao gồm thuế",
      path: ["unitPriceBT"],
    }
  );

type PriceFormValues = z.infer<typeof priceFormSchema>;

interface PriceModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  category: string;
  onSuccess?: () => void;
}

export const PriceModal: React.FC<PriceModalProps> = ({
  isOpen,
  onClose,
  productId,
  productName,
  category,
  onSuccess,
}) => {
  const router = useRouter();
  const [createProductPrice, { isLoading }] = useCreateProductPriceMutation();

  const { data: applyForCodes } = useGetAllCodeQuery({
    codeTypeId: CODETYPE_APPLY_FOR,
  });
  const { data: currencyCodes } = useGetAllCodeQuery({
    codeTypeId: CODETYPE_CURRENCY,
  });

  const form = useForm<PriceFormValues>({
    resolver: zodResolver(priceFormSchema),
    mode: "onSubmit",
    defaultValues: {
      productName: productName,
      unitPriceBT: undefined as unknown as number,
      unitPriceAT: undefined as unknown as number,
      taxRate: 0,
      description: "",
      currency: "VND",
      applyDate: undefined as unknown as Date,
      applyFor: "CLIENT",
    },
  });

  const validatePriceFields = () => {
    const unitPriceBT = form.getValues("unitPriceBT");
    const unitPriceAT = form.getValues("unitPriceAT");

    const hasBT =
      unitPriceBT !== undefined &&
      unitPriceBT !== null &&
      typeof unitPriceBT === "number" &&
      !isNaN(unitPriceBT);
    const hasAT =
      unitPriceAT !== undefined &&
      unitPriceAT !== null &&
      typeof unitPriceAT === "number" &&
      !isNaN(unitPriceAT);

    if (!hasBT && !hasAT) {
      form.setError("unitPriceBT", {
        type: "manual",
        message: "Vui lòng nhập giá chưa bao gồm thuế hoặc giá đã bao gồm thuế",
      });
      return false;
    } else {
      form.clearErrors("unitPriceBT");
      return true;
    }
  };

  const validateApplyDate = () => {
    const applyDate = form.getValues("applyDate");

    if (!applyDate || applyDate === undefined) {
      form.setError("applyDate", {
        type: "manual",
        message: "Ngày áp dụng là bắt buộc",
      });
      return false;
    } else {
      form.clearErrors("applyDate");
      return true;
    }
  };

  const {
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: {},
  } = form;

  const unitPriceBT = watch("unitPriceBT");
  const unitPriceATVal = watch("unitPriceAT");
  const taxRate = watch("taxRate");
  const [lastEdited, setLastEdited] = React.useState<"BT" | "AT">("BT");
  const [taxRateOpen, setTaxRateOpen] = React.useState(false);

  const taxAmount = React.useMemo(() => {
    if (lastEdited === "BT") {
      const bt = Number(unitPriceBT || 0);
      const tr = Number(taxRate || 0);
      return (bt * tr) / 100;
    } else {
      const at = Number(unitPriceATVal || 0);
      const tr = Number(taxRate || 0);
      const denominator = 1 + tr / 100;
      const bt = denominator > 0 ? at / denominator : 0;
      return at - bt;
    }
  }, [lastEdited, unitPriceBT, unitPriceATVal, taxRate]);

  const unitPriceAT = React.useMemo(() => {
    if (lastEdited === "BT") {
      const bt = Number(unitPriceBT || 0);
      return bt + taxAmount;
    } else {
      return Number(unitPriceATVal || 0);
    }
  }, [lastEdited, unitPriceBT, unitPriceATVal, taxAmount]);

  const computedBT = React.useMemo(() => {
    if (lastEdited === "BT") {
      return Number(unitPriceBT || 0);
    }
    const at = Number(unitPriceATVal || 0);
    const tr = Number(taxRate || 0);
    const denom = 1 + tr / 100;
    return denom > 0 ? at / denom : 0;
  }, [lastEdited, unitPriceBT, unitPriceATVal, taxRate]);

  useEffect(() => {
    if (isOpen) {
      reset({
        productName: productName,
        unitPriceBT: undefined as unknown as number,
        unitPriceAT: undefined as unknown as number,
        taxRate: 0,
        description: "",
        currency: "VND",
        applyDate: undefined as unknown as Date,
        applyFor: "CLIENT",
      });
      form.clearErrors();
    }
  }, [isOpen, productName, reset, form]);

  useEffect(() => {
    if (lastEdited === "BT") {
      const bt = Number(form.getValues("unitPriceBT") || 0);
      const tr = Number(form.getValues("taxRate") || 0);
      const at = bt + (bt * tr) / 100;
      setValue("unitPriceAT", Number.isFinite(at) ? at : 0, {
        shouldValidate: true,
      });
    } else {
      const at = Number(form.getValues("unitPriceAT") || 0);
      const tr = Number(form.getValues("taxRate") || 0);
      const bt = 1 + tr / 100 > 0 ? at / (1 + tr / 100) : 0;
      setValue("unitPriceBT", Number.isFinite(bt) ? bt : 0, {
        shouldValidate: true,
      });
    }
  }, [taxRate, lastEdited, form, setValue]);

  const mapOptions = useMemo(
    () =>
      (
        list?: {
          Id: string;
          Code: string;
          Value: string;
          DisplayAs: string | null;
          Description?: string | null;
        }[]
      ) =>
        (list ?? []).map((c) => ({
          key: c.Id,
          value: c.Code,
          label: c.DisplayAs || c.Value || c.Code,
          description: c.Description,
        })),
    []
  );

  const currencyOptions = useMemo(
    () => mapOptions(currencyCodes?.data),
    [mapOptions, currencyCodes?.data]
  );
  const applyForOptions = useMemo(
    () => mapOptions(applyForCodes?.data),
    [mapOptions, applyForCodes?.data]
  );

  const onSubmit = async (
    values: PriceFormValues,
    shouldContinue: boolean = false
  ) => {
    try {
      if (
        (!values.unitPriceBT || values.unitPriceBT <= 0) &&
        (!values.unitPriceAT || values.unitPriceAT <= 0)
      ) {
        toast.error("Vui lòng nhập giá chưa bao gồm thuế hoặc giá đã bao gồm thuế");
        return;
      }

      const requestData = {
        ProductId: productId,
        Name: values.productName || productName,
        Category: category,
        ApplyOn: dayjs(values.applyDate).format("YYYY-MM-DD"),
        Currency: values.currency,
        ApplyFor: values.applyFor,
        UnitPriceBT: computedBT,
        UnitPriceAT: unitPriceAT,
        TaxAmt: taxAmount,
        TaxRate: values.taxRate,
        Note: values.description,
        Status: "ACT",
        CreatedOn: dayjs().format("YYYY-MM-DD HH:mm:ss"),
        CreatedBy: "current-user",
      };

      await createProductPrice(requestData).unwrap();
      toast.success("Thêm giá sản phẩm thành công!");

      if (shouldContinue) {
        reset({
          productName: values.productName,
          unitPriceBT: 0,
          taxRate: 0,
          description: "",
          currency: values.currency,
          applyDate: undefined as unknown as Date,
          applyFor: "CLIENT",
        });
        onSuccess?.();
      } else {
        onClose();
        onSuccess?.();
        router.push(
          `/sale/price-and-discount-management/product-price-management/detail/${productId}`
        );
      }
    } catch {
      toast.error("Có lỗi xảy ra khi thêm giá sản phẩm");
    }
  };

  const handleSaveAndContinue = async () => {
    const isPriceValid = validatePriceFields();
    const isDateValid = validateApplyDate();
    if (isPriceValid && isDateValid) {
      handleSubmit((values) => onSubmit(values, true))();
    }
  };

  const handleSave = async () => {
    const isPriceValid = validatePriceFields();
    const isDateValid = validateApplyDate();
    if (isPriceValid && isDateValid) {
      handleSubmit((values) => onSubmit(values, false))();
    }
  };

  const numberInputCommonProps = {
    inputMode: "decimal" as const,
    step: "any",
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      if (e.currentTarget.value === "0" || e.currentTarget.value === "0.00") {
        e.currentTarget.value = "";
      }
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "-") e.preventDefault();
    },
  };

  return (
    <div className="[&_.fixed]:max-h-[90vh] [&_.fixed]:overflow-hidden">
      <FormModal
        isOpen={isOpen}
        onClose={onClose}
        title={`Thêm mới giá sản phẩm${productName ? ` '${productName}'` : ""}`}
        showFooter={false}
        className="max-w-3xl"
      >
        <FormProvider {...form}>
          <div
            style={{
              maxHeight: "calc(90vh - 120px)",
              overflowY: "auto",
              padding: "16px",
            }}
          >
            <form className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="text-sm font-medium flex items-center gap-1">
                    Tên sản phẩm <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={productName || "Đang tải..."}
                    disabled
                    className="bg-gray-50"
                  />
                </div>
                <FormField
                  control={form.control}
                  name="unitPriceBT"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium flex items-center gap-1">
                        Giá chưa bao gồm thuế (BT){" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Nhập giá chưa bao gồm thuế (hoặc sau thuế)"
                          min={0}
                          {...numberInputCommonProps}
                          {...field}
                          value={field.value || ""}
                          onChange={(e) => {
                            setLastEdited("BT");
                            if (!e.target.value || e.target.value === "") {
                              setValue(
                                "unitPriceAT",
                                undefined as unknown as number,
                                { shouldValidate: false }
                              );
                              field.onChange(undefined);
                              form.clearErrors("unitPriceBT");
                            } else {
                              form.clearErrors("unitPriceBT");
                              const btValue = parseFloat(e.target.value);
                              if (!isNaN(btValue)) {
                                const taxRate = form.getValues("taxRate") || 0;
                                const atValue =
                                  btValue + (btValue * taxRate) / 100;
                                setValue("unitPriceAT", atValue, {
                                  shouldValidate: false,
                                });
                              }
                              field.onChange(btValue);
                            }
                          }}
                          className={`text-left w-[280px] ${fieldState.error ? "border-red-500" : ""}`}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="taxRate"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium flex items-center gap-1">
                        Thuế suất (%) <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Popover
                          open={taxRateOpen}
                          onOpenChange={setTaxRateOpen}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={taxRateOpen}
                              className={`w-full justify-between text-left w-[280px] cursor-pointer ${fieldState.error ? "border-red-500" : ""}`}
                            >
                              {field.value !== undefined && field.value !== null
                                ? TAX_RATE_OPTIONS.find(
                                    (option) => option.value === field.value
                                  )?.label || `${field.value}%`
                                : "Chọn thuế suất..."}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0">
                            <Command>
                              <CommandInput placeholder="Tìm kiếm, nhập thuế suất" />
                              <CommandEmpty>
                                <div className="p-2">
                                  <Input
                                    type="number"
                                    placeholder="Nhập thuế suất tùy chỉnh (%)"
                                    min={0}
                                    max={100}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        const value = parseFloat(
                                          (e.target as HTMLInputElement).value
                                        );
                                        if (
                                          !isNaN(value) &&
                                          value >= 0 &&
                                          value <= 100
                                        ) {
                                          field.onChange(value);
                                          setTaxRateOpen(false);
                                        }
                                      }
                                    }}
                                  />
                                </div>
                              </CommandEmpty>
                              <CommandGroup>
                                {TAX_RATE_OPTIONS.map((option) => (
                                  <CommandItem
                                    key={option.value}
                                    value={option.label}
                                    onSelect={() => {
                                      field.onChange(option.value);
                                      setTaxRateOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={`mr-2 h-4 w-4 ${
                                        field.value === option.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      }`}
                                    />
                                    {option.label}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="unitPriceAT"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium flex items-center gap-1">
                        Giá đã bao gồm thuế (AT){" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Nhập giá đã bao gồm thuế (hoặc chưa bao gồm thuế)"
                          min={0}
                          {...numberInputCommonProps}
                          {...field}
                          value={field.value || ""}
                          onChange={(e) => {
                            setLastEdited("AT");
                            if (!e.target.value || e.target.value === "") {
                              setValue(
                                "unitPriceBT",
                                undefined as unknown as number,
                                { shouldValidate: false }
                              );
                              field.onChange(undefined);
                              form.clearErrors("unitPriceBT");
                            } else {
                              form.clearErrors("unitPriceBT");
                              const atValue = parseFloat(e.target.value);
                              if (!isNaN(atValue)) {
                                const taxRate = form.getValues("taxRate") || 0;
                                const btValue =
                                  1 + taxRate / 100 > 0
                                    ? atValue / (1 + taxRate / 100)
                                    : atValue;
                                setValue("unitPriceBT", btValue, {
                                  shouldValidate: false,
                                });
                              }
                              field.onChange(atValue);
                            }
                          }}
                          className={`text-left w-[280px] ${fieldState.error ? "border-red-500" : ""}`}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium flex items-center gap-1">
                        Tiền tệ <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            className={`w-[280px] h-10 cursor-pointer ${fieldState.error ? "border-red-500" : ""}`}
                          >
                            <SelectValue placeholder="Chọn tiền tệ" />
                          </SelectTrigger>
                          <SelectContent>
                            {currencyOptions.map((o) => (
                              <SelectItem key={o.key} value={o.value}>
                                {o.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="applyDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium flex items-center gap-1">
                        Ngày áp dụng <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <DatePicker
                          value={field.value}
                          onChange={(d) => {
                            field.onChange(d);
                            if (d) {
                              form.clearErrors("applyDate");
                            }
                          }}
                          placeholder="dd/mm/yyyy"
                          disableDate={(date) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            return date < today;
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="applyFor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium flex items-center gap-1">
                        Áp dụng cho <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="w-[280px] h-10 cursor-pointer">
                            <SelectValue placeholder="Chọn áp dụng cho" />
                          </SelectTrigger>
                          <SelectContent>
                            {applyForOptions.map((o) => (
                              <SelectItem key={o.key} value={o.value}>
                                <div className="flex items-center space-x-2">
                                  <span>{o.label}</span>
                                  {o.description && (
                                    <span className="text-xs text-gray-500">
                                      ({o.description})
                                    </span>
                                  )}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                  <FormItem className="col-span-2">
                    <FormLabel className="text-sm font-medium">Mô tả</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Nhập mô tả" {...field} rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isLoading}
                >
                  Hủy
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={isLoading}
                  className="cursor-pointer"
                >
                  {isLoading ? "Đang lưu..." : "Lưu"}
                </Button>
                <Button
                  type="button"
                  onClick={handleSaveAndContinue}
                  disabled={isLoading}
                  className="cursor-pointer"
                >
                  {isLoading ? "Đang lưu..." : "Lưu và Tiếp tục"}
                </Button>
              </div>
            </form>
          </div>
        </FormProvider>
      </FormModal>
    </div>
  );
};
