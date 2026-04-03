"use client";

import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
} from "@/components/ui/command";
import PointsRedeemDialog from "./points-redeem-dialog";
import AddCustomerDialog from "./customer/add-customer-dialog";
import CustomerList from "./customer/customer-list";
import CustomerInfoDisplay from "./customer/customer-info-display";

export type Customer = { id: string; name: string; phone?: string };

export default function CustomerSearch({
  onSelect,
}: {
  onSelect?: (c: Customer) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [pointsDialogOpen, setPointsDialogOpen] = useState(false);
  const [addCustomerDialogOpen, setAddCustomerDialogOpen] = useState(false);

  const handleSelect = (c: Customer) => {
    setSelected(c);
    setOpen(false);
    onSelect?.(c);
  };

  const customers: Customer[] = [
    { id: "c1", name: "Chị Trân", phone: "0987654321" },
    { id: "c2", name: "Anh Hùng", phone: "0911340115" },
    { id: "c3", name: "TEN KHACH HANG 4", phone: "sdt 3" },
    { id: "c4", name: "TEN KHACH HANG 5", phone: "sdt 5" },
    { id: "c5", name: "TEN KHACH HANG 6", phone: "sdt 6" },
  ];

  const handleRedeemPoints = () => {
    // TODO: Implement points redemption logic
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">Tên khách hàng</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder={selected ? selected.name : "Tìm khách hàng"}
              readOnly
            />
          </div>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          side="bottom"
          sideOffset={6}
          className="z-50 w-[min(92vw,360px)] p-0"
        >
          <Command>
            <CommandInput placeholder="Nhập tên/SDT..." />
            <CommandEmpty>Không tìm thấy khách hàng</CommandEmpty>
            <CommandGroup heading="Gợi ý">
              <CustomerList
                customers={customers}
                onSelectCustomer={handleSelect}
                onAddNewCustomer={() => setAddCustomerDialogOpen(true)}
              />
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
      {selected && (
        <CustomerInfoDisplay
          customer={selected}
          onRemove={() => setSelected(null)}
          onRedeemPoints={() => setPointsDialogOpen(true)}
        />
      )}

      <PointsRedeemDialog
        open={pointsDialogOpen}
        onOpenChange={setPointsDialogOpen}
        customerPoints={0} // TODO: Get from customer data
        onRedeem={handleRedeemPoints}
      />

      <AddCustomerDialog
        open={addCustomerDialogOpen}
        onOpenChange={setAddCustomerDialogOpen}
        onSubmit={() => {
          // TODO: Implement add customer logic
          // After adding, you might want to refresh the customer list
        }}
      />
    </div>
  );
}
