import { SupplierType } from "@/types/supplier";
import { ColumnDef } from "@tanstack/react-table";
import { SupplierTypeTable } from "./supplier-type-tables";

interface SupplierTypeListingContentProps {
  supplierTypes: SupplierType[];
  totalItems: number;
  columns: ColumnDef<SupplierType, unknown>[];
  onAdd: () => void;
}

export function SupplierTypeListingContent({
  supplierTypes,
  totalItems,
  columns,
  onAdd,
}: SupplierTypeListingContentProps) {
  return (
    <SupplierTypeTable
      data={supplierTypes}
      totalItems={totalItems}
      columns={columns}
      onAdd={onAdd}
    />
  );
}
