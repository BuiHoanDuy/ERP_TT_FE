"use client";

import { useParams } from "next/navigation";
import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useGetCustomerAddressesQuery } from "@/store/features/customer/customerApi";
import { AddressHistoryTable } from "@/features/sale/customer-list/components/address-history-table";
import {
  createAddressColumns,
  AddressRow,
} from "@/features/sale/customer-list/components/address-history-table/columns";
import { useQueryState, parseAsInteger } from "nuqs";

export default function AddressesTabPage() {
  const { id } = useParams();

  const {
    data: addressesData,
    isLoading,
    error,
  } = useGetCustomerAddressesQuery(id as string);
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));

  const addresses = addressesData?.data || [];

  const processedAddresses = useMemo(() => {
    const rows: AddressRow[] = [...addresses];
    return rows;
  }, [addresses]);

  const paginatedAddresses = useMemo(() => {
    const start = (pageNum - 1) * pageSize;
    return processedAddresses.slice(start, start + pageSize);
  }, [processedAddresses, pageNum, pageSize]);

  const columns = useMemo(() => createAddressColumns(), []);

  if (error) {
    return (
      <Card className="bg-gray-50">
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            Có lỗi xảy ra khi tải dữ liệu địa chỉ
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="bg-gray-50">
      <div>
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[200px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">
                Đang tải dữ liệu địa chỉ...
              </p>
            </div>
          </div>
        ) : (
          <AddressHistoryTable
            data={paginatedAddresses}
            totalItems={processedAddresses.length}
            columns={columns}
          />
        )}
      </div>
    </div>
  );
}
