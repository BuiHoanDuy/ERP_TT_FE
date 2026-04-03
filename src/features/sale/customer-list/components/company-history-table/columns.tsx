"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CustomerCompany } from "@/types/customer";

export type CompanyRow = CustomerCompany;

export const createCompanyColumns = (): ColumnDef<CompanyRow>[] => [
  {
    accessorKey: "name",
    header: "Tên công ty",
    cell: ({ row }) => {
      const name = row.getValue("name") as string;
      return (
        <div className="max-w-[200px] truncate font-medium" title={name}>
          {name}
        </div>
      );
    },
  },
  {
    accessorKey: "address",
    header: "Địa chỉ",
    cell: ({ row }) => {
      const address = row.getValue("address") as string;
      return address ? (
        <div className="max-w-[300px] truncate" title={address}>
          {address}
        </div>
      ) : (
        "-"
      );
    },
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      const email = row.getValue("email") as string;
      return email ? (
        <a
          href={`mailto:${email}`}
          className="text-blue-600 hover:text-blue-800 hover:underline"
        >
          {email}
        </a>
      ) : (
        "-"
      );
    },
  },
  {
    accessorKey: "phoneNumber",
    header: "Số điện thoại",
    cell: ({ row }) => {
      const phoneNumber = row.getValue("phoneNumber") as string;
      return phoneNumber ? (
        <a
          href={`tel:${phoneNumber}`}
          className="text-blue-600 hover:text-blue-800 hover:underline"
        >
          {phoneNumber}
        </a>
      ) : (
        "-"
      );
    },
  },
];
