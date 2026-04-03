"use client";

import React from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Search } from "lucide-react";

type Customer = any;

type CustomerPickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customers: Customer[];
  inputValue: string;
  onInputChange: (value: string) => void;
  onSelectCustomer: (customer: Customer) => void;
  placeholder?: string;
};

const CustomerPicker: React.FC<CustomerPickerProps> = ({
  open,
  onOpenChange,
  customers,
  inputValue,
  onInputChange,
  onSelectCustomer,
  placeholder = "Tìm theo tên, SĐT, mã khách hàng... (F4)",
}) => {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            readOnly
            onClick={() => onOpenChange(true)}
            placeholder={placeholder}
            className="pl-10"
          />
        </div>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-[600px] max-w-[80vw]">
        <Command>
          <CommandInput
            placeholder="Tìm kiếm"
            value={inputValue}
            onValueChange={(v) => onInputChange(v as string)}
          />
          <CommandList className="max-h-[320px] overflow-y-auto">
            <CommandEmpty>Không tìm thấy</CommandEmpty>
            <CommandGroup>
              {customers?.map((customer: any) => (
                <CommandItem
                  key={customer.id}
                  value={`${customer.id} - ${customer.name} - ${customer.phoneNumber}`}
                  className="py-3"
                  onSelect={() => onSelectCustomer(customer)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-medium text-xs">
                        {customer.name?.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{customer.name}</p>
                      <p className="text-xs text-gray-600">
                        {customer.phoneNumber}
                      </p>
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default CustomerPicker;
