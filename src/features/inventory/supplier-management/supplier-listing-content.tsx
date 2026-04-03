"use client";

import { ColumnDef } from "@tanstack/react-table";
import { SupplierTable } from "./supplier-table";
import { Building2 } from "lucide-react";
import { Supplier } from "@/types/supplier";

interface SupplierListingContentProps {
  suppliers: Supplier[];
  totalSuppliers: number;
  columns: ColumnDef<Supplier, any>[];
  onAdd?: () => void;
  onTableStateChange?: (state: { sorting: any; filters: any }) => void;
}

export function SupplierListingContent({
  suppliers,
  totalSuppliers,
  columns,
  onAdd,
}: SupplierListingContentProps) {
  return (
    <div className="space-y-6 mx-6 py-1">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl flex font-bold tracking-tight">
          <Building2 className="w-8 h-8 mr-2" />
          Danh sách nhà cung cấp
        </h1>
      </div>
      <SupplierTable
        data={suppliers}
        totalItems={totalSuppliers}
        columns={columns}
        onAdd={onAdd}
      />
    </div>
  );
}
