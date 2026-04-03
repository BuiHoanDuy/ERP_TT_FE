"use client";

import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverAnchor,
} from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup } from "@/components/ui/command";
import PointsRedeemDialog from "@/app/(pos)/components/layout/customer/points-redeem-dialog";
import AddCustomerDialog from "./add-customer-dialog";
import CustomerList from "./customer-list";
import CustomerInfoDisplay from "./customer-info-display";
import { useCustomerId } from "@/app/(pos)/hooks/payment/use-customer-id";
import { useGetCustomerPointsQuery } from "@/store/features/customer/customerApi";
import {
  useGetCustomersQuery,
  useGetCustomerByIdQuery,
} from "@/store/features/customer/customerApi";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useActiveRedeemedPoints } from "@/app/(pos)/store/use-pos-ui-store";
import { usePosHeaderInfo } from "@/app/(pos)/hooks/use-pos-header-info";
import { useCustomerSearchFocus } from "@/app/(pos)/hooks/use-pos-shortcuts";
import { skipToken } from "@reduxjs/toolkit/query";

export type Customer = { id: string; name: string; phone?: string };

export default function CustomerSearch({
  onSelect,
  onRedeemPoints,
}: {
  onSelect?: (c: Customer) => void;
  onRedeemPoints?: (points: number) => void;
}) {
  const { customerId, setGlobalCustomerId, setSelectedCustomer } =
    useCustomerId();
  const { employeeName, employeeId } = usePosHeaderInfo();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [pointsDialogOpen, setPointsDialogOpen] = useState(false);
  const [addCustomerDialogOpen, setAddCustomerDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 500);

  const inputRef = React.useRef<HTMLInputElement>(null);
  useCustomerSearchFocus(inputRef);

  const handleSelect = (c: Customer) => {
    setSelected(c);
    setOpen(false);
    onSelect?.(c);
    setGlobalCustomerId(c.id);
    setSelectedCustomer({ id: c.id, name: c.name, phoneNumber: c.phone });
  };

  const enableSearch = debouncedSearch.trim().length >= 2;
  const PAGE_SIZE = 10;
  const [pageNum, setPageNum] = useState(1);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [hasMore, setHasMore] = useState(false);

  const queryArgs = enableSearch
    ? { pageNum, pageSize: PAGE_SIZE, search: debouncedSearch.trim() }
    : { pageNum, pageSize: PAGE_SIZE };
  const { data: customersResponse, refetch: refetchCustomers } =
    useGetCustomersQuery(open ? (queryArgs as any) : skipToken, {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    });

  React.useEffect(() => {
    setPageNum(1);
    setCustomers([]);
    setHasMore(false);
  }, [debouncedSearch]);

  React.useEffect(() => {
    if (open) {
      refetchCustomers();
    }
  }, [open, refetchCustomers]);

  React.useEffect(() => {
    const list = ((customersResponse?.data as any[]) || []).map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phoneNumber,
    }));
    setCustomers((prev) => (pageNum === 1 ? list : [...prev, ...list]));
    setHasMore((list?.length ?? 0) >= PAGE_SIZE);
  }, [customersResponse, pageNum]);

  const loadMoreCustomers = React.useCallback(() => {
    if (hasMore) setPageNum((p) => p + 1);
  }, [hasMore]);

  const { data: pointsRes } = useGetCustomerPointsQuery(customerId || "", {
    skip: !customerId,
  });
  const customerPoints = pointsRes?.data?.totalPoints ?? 0;
  const { used: redeemedPoints } = useActiveRedeemedPoints();
  const [displayPoints, setDisplayPoints] = useState(0);

  const { data: selectedCustomerRes } = useGetCustomerByIdQuery(
    customerId || "",
    { skip: !customerId }
  );
  React.useEffect(() => {
    if (!customerId) {
      setSelected(null);
      setDisplayPoints(0);
      return;
    }

    if (selectedCustomerRes?.data) {
      const customerData = selectedCustomerRes.data;
      const name = customerData.name;
      const phone = (customerData as any)?.phoneNumber as string | undefined;
      const address = (customerData as any)?.address as string | undefined;
      setSelected({ id: customerId, name, phone } as any);
      setSelectedCustomer({
        id: customerId,
        name,
        phoneNumber: phone,
        address,
      });
    }
  }, [customerId, selectedCustomerRes]);

  React.useEffect(() => {
    if (customerId) {
      const calculatedPoints = Math.max(0, customerPoints - redeemedPoints);
      setDisplayPoints(calculatedPoints);
    }
  }, [customerPoints, redeemedPoints, customerId]);

  // Reset search when popover closes (click outside)
  React.useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  const handleRedeemPoints = (points: number) => {
    onRedeemPoints?.(points);
  };

  return (
    <div className="space-y-1">
      <Label className="text-sm font-medium">Tên khách hàng</Label>
      {!selected ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverAnchor asChild>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={inputRef}
                className="pl-9"
                placeholder="Tìm khách hàng (F4) "
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setOpen(true);
                }}
                onFocus={() => {
                  setOpen(true);
                  refetchCustomers();
                }}
                data-pos-customer-input
              />
            </div>
          </PopoverAnchor>
          <PopoverContent
            align="start"
            side="bottom"
            sideOffset={8}
            className="z-50 w-[min(92vw,360px)] p-0 max-h-[55vh] overflow-y-auto"
            onScroll={(e) => {
              const el = e.currentTarget as HTMLDivElement;
              if (
                hasMore &&
                el.scrollTop + el.clientHeight >= el.scrollHeight - 40
              ) {
                loadMoreCustomers();
              }
            }}
            onOpenAutoFocus={(e) => e.preventDefault()}
            onInteractOutside={(e) => {
              const target = e.target as HTMLElement;
              if (target?.closest("[data-pos-customer-input]")) {
                e.preventDefault();
              }
            }}
          >
            <Command>
              <CommandEmpty>
                {enableSearch
                  ? "Không tìm thấy khách hàng"
                  : "Nhập ít nhất 2 ký tự để tìm"}
              </CommandEmpty>
              <CommandGroup heading={enableSearch ? "Kết quả" : "Gợi ý"}>
                <CustomerList
                  customers={customers}
                  onSelectCustomer={handleSelect}
                  onAddNewCustomer={() => setAddCustomerDialogOpen(true)}
                  showEmptyText={enableSearch && customers.length === 0}
                  onLoadMore={loadMoreCustomers}
                  hasMore={hasMore && customers.length > 0}
                />
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>
      ) : (
        <CustomerInfoDisplay
          customer={{ ...selected, points: displayPoints } as any}
          onRemove={() => {
            setSelected(null);
            setSearch("");
            setGlobalCustomerId(undefined as any);
            setSelectedCustomer(undefined);
          }}
          onRedeemPoints={() => setPointsDialogOpen(true)}
        />
      )}

      <PointsRedeemDialog
        open={pointsDialogOpen}
        onOpenChange={setPointsDialogOpen}
        customerPoints={customerPoints}
        onRedeem={handleRedeemPoints}
      />

      <AddCustomerDialog
        open={addCustomerDialogOpen}
        onOpenChange={setAddCustomerDialogOpen}
        onSubmit={() => {
          setAddCustomerDialogOpen(false);
        }}
        defaultEmployeeName={employeeName}
        defaultEmployeeId={employeeId}
      />
    </div>
  );
}
