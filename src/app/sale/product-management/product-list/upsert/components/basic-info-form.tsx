"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormCombobox } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { Plus, Info } from "lucide-react";
import { Controller, UseFormReturn } from "react-hook-form";
import {
  TooltipTrigger,
  TooltipContent,
  Tooltip,
} from "@radix-ui/react-tooltip";

interface BasicInfoFormProps {
  form: UseFormReturn<any>;
  isCombo?: boolean;
  categoryOptions: Array<{ label: string; value: string }>;
  loadingCategories: boolean;
  hasMore: boolean;
  loadMore: () => void;
  uomOptions: Array<{ label: string; value: string }>;
  loadingUom: boolean;
  onUomModalOpen: () => void;
}

export function BasicInfoForm({
  form,
  isCombo = false,
  categoryOptions,
  loadingCategories,
  hasMore,
  loadMore,
  uomOptions,
  loadingUom,
  onUomModalOpen,
}: BasicInfoFormProps) {
  const { control, register, formState: { errors } } = form;

  const productNameLabel = isCombo ? "Tên gói sản phẩm" : "Tên sản phẩm";
  const productNamePlaceholder = isCombo ? "Nhập tên gói sản phẩm" : "Nhập tên sản phẩm";
  const productCodePlaceholder = isCombo ? "Nhập mã gói sản phẩm" : "Nhập mã sản phẩm";
  const barcodePlaceholder = isCombo ? "Nhập mã vạch cho gói sản phẩm" : "Nhập mã vạch cho sản phẩm";
  const descriptionPlaceholder = isCombo ? "Nhập mô tả gói sản phẩm" : "Nhập mô tả sản phẩm";
  const notePlaceholder = isCombo ? "Nhập ghi chú gói sản phẩm" : "Nhập ghi chú sản phẩm";

  const tooltipText = isCombo
    ? "Tên gói sản phẩm không bao gồm các giá trị thuộc tính như màu săc, chất lượng, kích thước, trọng lượng, ..."
    : "Tên sản phẩm không bao gồm các giá trị thuộc tính như màu săc, chất lượng, kích thước, trọng lượng, ...";

  const productCodeTooltip = isCombo
    ? "Mã không trùng lặp để định danh giữa các sản phẩm combo"
    : "Mã không trùng lặp để định danh giữa các sản phẩm";

  return (
    <div className="space-y-6 lg:col-span-2">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-sm font-medium flex items-center gap-1">
            {productNameLabel} <span className="text-red-500">*</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
              </TooltipTrigger>
              <TooltipContent
                side="right"
                className="max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
              >
                <div className="space-y-2">
                  <p className="text-xs ml-2 p-2">
                    {tooltipText}
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          </Label>
          <Input
            placeholder={productNamePlaceholder}
            className="mt-1"
            maxLength={255}
            {...register("name")}
          />
          {errors?.name?.message ? (
            <p className="text-sm text-red-500 mt-1">
              {String(errors.name.message)}
            </p>
          ) : null}
        </div>
        <div>
          <div className="flex items-center gap-1">
            <Label className="text-sm font-medium flex items-center gap-1">
              Mã sản phẩm <span className="text-red-500">*</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  className="max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
                >
                  <div className="space-y-2">
                    <p className="text-xs ml-2 p-2">
                      {productCodeTooltip}
                    </p>
                  </div>
                </TooltipContent>
              </Tooltip>
            </Label>
          </div>
          <Input
            placeholder={productCodePlaceholder}
            className="mt-1"
            maxLength={50}
            {...register("productCode")}
          />
          {errors?.productCode?.message ? (
            <p className="text-sm text-red-500 mt-1">
              {String(errors.productCode.message)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-sm font-medium">Mã SKU</Label>
          <Input
            placeholder="Nhập mã SKU"
            className="mt-1"
            maxLength={100}
            {...register("sku")}
          />
          {errors?.sku?.message ? (
            <p className="text-sm text-red-500 mt-1">
              {String(errors.sku.message)}
            </p>
          ) : null}
        </div>
        <div>
          <Label className="text-sm font-medium">
            Mã vạch/ Barcode
          </Label>
          <Input
            placeholder={barcodePlaceholder}
            className="mt-1"
            maxLength={100}
            {...register("barcode")}
          />
          {errors?.barcode?.message ? (
            <p className="text-sm text-red-500 mt-1">
              {String(errors.barcode.message)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div>
            <Label className="text-sm font-medium">
              Phân loại ngành hàng
            </Label>{" "}
            <span className="text-red-500 gap-1">*</span>
          </div>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <FormCombobox
                value={field.value}
                onChange={(v) =>
                  field.onChange(
                    Array.isArray(v) ? v : v ? [v] : []
                  )
                }
                options={categoryOptions}
                placeholder={
                  loadingCategories
                    ? "Đang tải..."
                    : "Chọn phân loại ngành hàng"
                }
                searchPlaceholder="Tìm danh mục..."
                emptyMessage="Không có danh mục phù hợp"
                disabled={loadingCategories}
                multiple
                displaySelectedAsCount
                onLoadMore={loadMore}
                hasMore={hasMore}
                isLoadingMore={loadingCategories}
              />
            )}
          />
          {errors?.categoryId?.message ? (
            <p className="text-sm text-red-500 mt-1">
              {String(errors.categoryId.message as any)}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <div>
            <Label className="text-sm font-medium">
              Đơn vị tính
            </Label>{" "}
            <span className="text-red-500 gap-1">*</span>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <Controller
                control={control}
                name="uom"
                render={({ field }) => (
                  <FormCombobox
                    className="truncate max-w-[235px]"
                    value={field.value}
                    onChange={(v) => field.onChange(v as string)}
                    options={uomOptions}
                    placeholder={
                      loadingUom ? "Đang tải..." : "Chọn đơn vị tính"
                    }
                    searchPlaceholder="Tìm đơn vị..."
                    emptyMessage="Không có đơn vị phù hợp"
                    disabled={loadingUom}
                  />
                )}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onUomModalOpen}
              className="text-xs flex-shrink-0 self-start h-10"
            >
              <Plus className="w-3 h-3 mr-1" />
              Thêm đơn vị
            </Button>
          </div>
          {errors?.uom?.message ? (
            <p className="text-sm text-red-500 mt-1">
              {String(errors.uom.message)}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium">Mô tả</Label>
        <Textarea
          placeholder={descriptionPlaceholder}
          className="mt-1"
          rows={3}
          maxLength={2000}
          {...register("description")}
        />
        {errors?.description?.message ? (
          <p className="text-sm text-red-500 mt-1">
            {String(errors.description.message)}
          </p>
        ) : null}
      </div>

      <div>
        <Label className="text-sm font-medium">Ghi chú</Label>
        <Textarea
          placeholder={notePlaceholder}
          className="mt-1"
          rows={3}
          maxLength={2000}
          {...register("note")}
        />
        {errors?.note?.message ? (
          <p className="text-sm text-red-500 mt-1">
            {String(errors.note.message)}
          </p>
        ) : null}
      </div>

      {/* Toggle switch for product status */}
      <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
        <div className="flex items-center space-x-3">
          <Label
            htmlFor="allowSale"
            className="text-sm font-medium"
          >
            Cho phép sản phẩm này được bán
          </Label>
        </div>
        <Controller
          control={control}
          name="allowSale"
          render={({ field }) => (
            <div className="flex items-center space-x-2">
              <span
                className={`text-sm ${!field.value ? "text-gray-500" : "text-gray-700"}`}
              >
                {field.value
                  ? "Đang hoạt động"
                  : "Ngưng hoạt động"}
              </span>
              <button
                type="button"
                id="allowSale"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  field.value ? "bg-blue-600" : "bg-gray-200"
                }`}
                onClick={() => field.onChange(!field.value)}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    field.value
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          )}
        />
      </div>
    </div>
  );
}
