"use client";

import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import { ModuleType } from "@/types/code";
import { CellAction } from "./cell-action";
import { Promotion } from "@/types/promotion";
import { getDisplayAs } from "@/utils/codeUtils";
import dayjs from "dayjs";
import { BenefitType } from "@/constants/promotion";
import { formatCurrency } from "@/app/(pos)/utils/formatting/format";

export const createColumns = (
  pageNum: number,
  pageSize: number,
  promotionType: ModuleType,
  saleChanel: ModuleType,
  applyDate: ModuleType,
  benefitTypes: ModuleType,
  onDelete?: (data: Promotion) => void,
  onEdit?: (data: Promotion) => void,
  handleToggleStatus?: (promotion: Promotion, newStatus: string) => void,
  handleShowDetail?: (data: Promotion) => void
): ColumnDef<Promotion>[] => [
  {
    id: "index",
    header: "Stt",
    size: 50,
    cell: ({ row }) => {
      return (
        <div className="text-left">
          {(pageNum - 1) * pageSize + row.index + 1}
        </div>
      );
    },
  },
  {
    id: "search",
    accessorKey: "Name",
    header: "Tên khuyến mãi",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words">
        {cell.getValue() as string}
      </div>
    ),
    enableSorting: true,
    enableGlobalFilter: true,
    meta: {
      label: "Tên khuyến mãi",
      placeholder: "Nhập để tìm kiếm...",
      variant: "text",
    },
  },
  {
    id: "promotionType",
    accessorKey: "PromotionType",
    header: "Loại khuyến mãi",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words text-center">
        {getDisplayAs(promotionType?.data, cell.getValue() as string)}
      </div>
    ),
    enableSorting: true,
    enableColumnFilter: true,
    meta: {
      label: "Loại khuyến mãi",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options: [
        ...(promotionType?.data?.map((item) => ({
          label: item.DisplayAs || item.Description,
          value: item.Code,
        })) ?? []),
      ],
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true;
      return row.getValue(columnId) === filterValue;
    },
  },
  {
    id: "BenefitValue",
    accessorKey: "BenefitValue",
    header: "Giá trị khuyến mãi",
    meta: {
      label: "Giá trị khuyến mãi",
    },

    cell: ({ row }) => {
      const benefitType = row.original.BenefitType;
      const benefitValue = row.original.BenefitValue;
      console.log("benefitType", benefitType);
      let displayValue: string | number = benefitValue;

      switch (benefitType) {
        case BenefitType.GIFT:
          displayValue = "Quà tặng";
          break;
        case BenefitType.DISCOUNT_PERCENT:
          displayValue = `${benefitValue}%`;
          break;
        case BenefitType.FIXED_PRICE:
          displayValue = `${formatCurrency(Number(benefitValue))}`;
          break;
        default:
          displayValue = benefitValue;
          break;
      }

      return (
        <div className="whitespace-normal break-words text-center">
          {displayValue}
        </div>
      );
    },
  },

  {
    id: "BenefitType",
    accessorKey: "BenefitType",
    header: "Hình thức khuyến mãi",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words text-center">
        {getDisplayAs(benefitTypes?.data, cell.getValue() as string)}
      </div>
    ),
    meta: {
      label: "Giá trị khuyến mãi",
    },
  },
  {
    id: "saleChannel",
    accessorKey: "SaleChannel",
    header: "Áp dụng cho",
    cell: ({ cell }) => (
      <div className="whitespace-normal break-words text-center">
        {getDisplayAs(saleChanel?.data, cell.getValue() as string)}
      </div>
    ),
    enableColumnFilter: true,
    meta: {
      label: "Áp dụng cho",
      placeholder: "Tất cả",
      variant: "multiSelect",
      options: [
        ...(saleChanel?.data?.map((item) => ({
          label: item.DisplayAs || item.Description,
          value: item.Code,
        })) ?? []),
      ],
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true;
      return row.getValue(columnId) === filterValue;
    },
  },
  {
    id: "remainingUses",
    accessorKey: "RemainingUses",
    header: "Đã sử dụng",
    meta: {
      label: "Số lượt đã dùng",
    },

    cell: ({ row }) => {
      const remainingUses = `${row.original.RemainingUses}/${row.original.MaxUsage}`;
      return (
        <div className="whitespace-normal break-words text-center">
          {remainingUses}
        </div>
      );
    },
  },
  {
    id: "applyDate",
    accessorKey: "ValidFrom",
    header: "Ngày bắt đầu",
    cell: ({ row }) => {
      const validFrom = row.getValue("applyDate") as string;
      const validTo = row.getValue("ValidTo") as string;
      const endDate = validTo ? new Date(validTo) : null;
      const today = new Date();

      const diffTime = endDate ? endDate.getTime() - today.getTime() : 0;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let textColor = "text-black";
      if (endDate) {
        if (diffDays < 0) {
          textColor = "text-red-600 font-semibold";
        } else if (diffDays <= 3) {
          textColor = "text-yellow-600 font-semibold";
        }
      }

      return (
        <div className={`${textColor} text-center`}>
          {dayjs(validFrom).format("DD/MM/YYYY")}
        </div>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: "Ngày áp dụng",
      placeholder: "Tất cả",
      variant: "select",
      options: [
        ...(applyDate?.data?.map((item) => ({
          label: item.DisplayAs || item.Description,
          value: item.Value,
        })) ?? []),
      ],
    },
    filterFn: (row, columnId, filterValue) => {
      if (!filterValue) return true;
      return row.getValue(columnId) === filterValue;
    },
  },
  {
    id: "ValidTo",
    accessorKey: "ValidTo",
    header: "Ngày kết thúc",
    meta: {
      label: "Ngày kết thúc",
    },
    cell: ({ cell }) => {
      const value = cell.getValue() as string;
      const endDate = value ? new Date(value) : null;
      const today = new Date();

      const diffTime = endDate ? endDate.getTime() - today.getTime() : 0;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let textColor = "text-black";

      if (endDate) {
        if (diffDays < 0) {
          textColor = "text-red-600 font-semibold";
        } else if (diffDays <= 3) {
          textColor = "text-yellow-600 font-semibold";
        }
      }

      return (
        <div className={`${textColor} text-center`}>
          {endDate ? dayjs(endDate).format("DD/MM/YYYY") : "-"}
        </div>
      );
    },
  },
  {
    id: "status",
    accessorKey: "Status",
    header: "Trạng thái",
    meta: {
      label: "Trạng thái",
    },

    cell: ({ cell }) => {
      const status = cell.getValue<string>() ?? "";

      const statusMap: Record<string, { label: string; className: string }> = {
        ACT: {
          label: "Hoạt động",
          className: "bg-green-100 text-green-800 border-green-200",
        },
        INA: {
          label: "Ngưng hoạt động",
          className: "bg-gray-100 text-gray-800 border-gray-200",
        },
        PND: {
          label: "Chờ áp dụng",
          className: "bg-yellow-100 text-yellow-800 border-yellow-200",
        },
      };

      const { label, className } = statusMap[status] ?? {
        label: "Không xác định",
        className: "bg-red-100 text-red-800 border-red-200",
      };

      return (
        <Badge variant="outline" className={`capitalize ${className} w-full`}>
          {label}
        </Badge>
      );
    },
  },

  {
    id: "actions",
    size: 100,
    cell: ({ row }) => (
      <CellAction
        data={row.original}
        onDelete={onDelete}
        onEdit={onEdit}
        onChangeStatus={handleToggleStatus}
        handleShowDetail={handleShowDetail}
      />
    ),
  },
];
