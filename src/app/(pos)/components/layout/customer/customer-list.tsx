import React from "react";
import { CommandItem } from "@/components/ui/command";
import { UserRound, Plus } from "lucide-react";
import { Customer } from "./customer-info-display";

interface CustomerListProps {
  customers: Customer[];
  onSelectCustomer: (customer: Customer) => void;
  onAddNewCustomer: () => void;
  showEmptyText?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export default function CustomerList({
  customers,
  onSelectCustomer,
  onAddNewCustomer,
  showEmptyText = false,
  onLoadMore,
  hasMore = false,
}: CustomerListProps) {
  return (
    <>
      <CommandItem key="new" className="py-2" onSelect={onAddNewCustomer}>
        <div className="flex items-center gap-2 text-primary">
          <Plus className="h-4 w-4" />
          <span>Thêm mới khách hàng</span>
        </div>
      </CommandItem>

      {showEmptyText && (
        <div className="text-center px-3 py-2 text-sm text-muted-foreground">
          Không tìm thấy khách hàng
        </div>
      )}

      {customers.map((customer) => (
        <CommandItem
          key={customer.id}
          value={`${customer.name} ${customer.phone ?? ""}`}
          onSelect={() => onSelectCustomer(customer)}
          className="py-2"
        >
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 overflow-hidden rounded bg-muted flex items-center justify-center">
              <UserRound className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">
                {customer.name}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {customer.phone}
              </div>
            </div>
          </div>
        </CommandItem>
      ))}

      {hasMore && (
        <CommandItem
          key="load-more"
          className="py-2 text-center"
          onSelect={() => onLoadMore?.()}
        >
          <span className="w-full text-center text-sm text-primary">
            Tải thêm…
          </span>
        </CommandItem>
      )}
    </>
  );
}
