"use client";

import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Column, ColumnDef } from "@tanstack/react-table";
import { getRecentYearsOptions } from "@/utils";
import { CustomerLoyalty } from "@/types/customer";
import { formatCurrency } from "@/app/(pos)/utils/formatting/format";
import { format } from "date-fns";

export const createPointsColumns = (
  pageNum: number,
  pageSize: number
): ColumnDef<CustomerLoyalty>[] => {
  const recentFiveYears = getRecentYearsOptions(5);

  return [
    {
      id: "index",
      header: "STT",
      size: 50,
      cell: ({ row }) => {
        return <div>{(pageNum - 1) * pageSize + row.index + 1}</div>;
      },
    },
    {
      id: "TransactionDate",
      accessorKey: "transactionDate",
      header: ({ column }: { column: Column<CustomerLoyalty, unknown> }) => (
        <DataTableColumnHeader column={column} title="Ngày giao dịch" />
      ),
      cell: ({ cell }) => {
        const transactionDate =
          cell.getValue<CustomerLoyalty["transactionDate"]>() || "";
        return <div>{format(new Date(transactionDate), "dd/MM/yyyy")}</div>;
      },
    },
    {
      id: "TransactionType",
      accessorKey: "transactionType",
      enableColumnFilter: true,
      header: ({ column }: { column: Column<CustomerLoyalty, unknown> }) => (
        <DataTableColumnHeader column={column} title="Loại giao dịch" />
      ),
      cell: ({ cell }) => {
        const transactionType =
          cell.getValue<CustomerLoyalty["transactionType"]>() || "";
        const transactionTypeText =
          transactionType === "EARN" ? "Điểm thưởng" : "Điểm sử dụng";
        const transactionTypeColor =
          transactionType === "EARN" ? "bg-primary" : "bg-red-700";
        const transactionTypeTextColor =
          transactionType === "EARN" ? "text-white" : "text-white";
        return (
          <Badge variant="outline" className={transactionTypeColor}>
            <span className={transactionTypeTextColor}>
              {transactionTypeText}
            </span>
          </Badge>
        );
      },
      meta: {
        label: "Loại giao dịch",
        variant: "select",
        options: [
          { label: "Điểm thưởng", value: "EARN" },
          { label: "Điểm sử dụng", value: "REDEEM" },
        ],
      },
    },
    {
      id: "LoyaltyPoints",
      accessorKey: "loyaltyPoints",
      header: ({ column }: { column: Column<CustomerLoyalty, unknown> }) => (
        <DataTableColumnHeader column={column} title="Điểm thưởng" />
      ),
      cell: ({ cell }) => {
        const amount = cell.getValue<CustomerLoyalty["loyaltyPoints"]>() || 0;
        const sign = amount > 0 ? "+" : amount < 0 ? "-" : "";
        const displayAmount = amount < 0 ? Math.abs(amount) : amount;
        return (
          <div className={amount > 0 ? "text-primary" : "text-red-500"}>
            {sign}
            {formatCurrency(displayAmount)}
          </div>
        );
      },
    },
    {
      id: "Description",
      accessorKey: "description",
      header: ({ column }: { column: Column<CustomerLoyalty, unknown> }) => (
        <DataTableColumnHeader column={column} title="Mô tả" />
      ),
    },
    {
      id: "Year",
      accessorKey: "year",
      enableColumnFilter: true,
      header: ({ column }: { column: Column<CustomerLoyalty, unknown> }) => (
        <DataTableColumnHeader column={column} title="Năm" />
      ),
      cell: ({ cell }) => {
        const year = cell.getValue<CustomerLoyalty["year"]>() || 0;
        return <div>{year}</div>;
      },
      meta: {
        label: "Năm",
        variant: "select",
        options: recentFiveYears,
      },
      enableSorting: true,
    },
  ];
};
