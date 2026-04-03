"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CustomerAddress } from "@/types/customer";

export type AddressRow = CustomerAddress;

export const createAddressColumns = (): ColumnDef<AddressRow>[] => [
  {
    accessorKey: "address",
    header: "Địa chỉ",
    cell: ({ row }) => {
      const address = row.getValue("address") as string;
      return (
        <div className="max-w-[300px] truncate" title={address}>
          {address}
        </div>
      );
    },
  },
  {
    accessorKey: "city",
    header: "Thành phố",
    cell: ({ row }) => {
      const city = row.getValue("city") as string;
      return city || "-";
    },
  },
  {
    accessorKey: "state",
    header: "Tỉnh/Thành",
    cell: ({ row }) => {
      const state = row.getValue("state") as string;
      return state || "-";
    },
  },
  {
    accessorKey: "zipCode",
    header: "Mã bưu điện",
    cell: ({ row }) => {
      const zipCode = row.getValue("zipCode") as string;
      return zipCode || "-";
    },
  },
  {
    accessorKey: "country",
    header: "Quốc gia",
    cell: ({ row }) => {
      const country = row.getValue("country") as string;
      return country || "-";
    },
  },
];
