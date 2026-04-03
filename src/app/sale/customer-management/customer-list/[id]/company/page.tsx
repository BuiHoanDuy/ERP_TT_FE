"use client";

import { useParams } from "next/navigation";
import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useGetCustomerCompaniesQuery } from "@/store/features/customer/customerApi";
import { CompanyHistoryTable } from "@/features/sale/customer-list/components/company-history-table";
import {
  CompanyRow,
  createCompanyColumns,
} from "@/features/sale/customer-list/components/company-history-table/columns";
import { useQueryState, parseAsInteger } from "nuqs";

export default function CompanyTabPage() {
  const { id } = useParams();

  const {
    data: companiesData,
    isLoading,
    error,
  } = useGetCustomerCompaniesQuery(id as string);
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));

  const companies = companiesData?.data || [];

  const processedCompanies = useMemo(() => {
    const rows: CompanyRow[] = [...companies];

    return rows;
  }, [companies]);

  const paginatedCompanies = useMemo(() => {
    const start = (pageNum - 1) * pageSize;
    return processedCompanies.slice(start, start + pageSize);
  }, [processedCompanies, pageNum, pageSize]);

  const columns = useMemo(() => createCompanyColumns(), []);

  if (error) {
    return (
      <Card className="bg-gray-50">
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            Có lỗi xảy ra khi tải dữ liệu công ty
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
                Đang tải dữ liệu công ty...
              </p>
            </div>
          </div>
        ) : (
          <CompanyHistoryTable
            data={paginatedCompanies}
            totalItems={processedCompanies.length}
            columns={columns}
            onAdd={() => {}}
            onAddText="Thêm mới công ty"
          />
        )}
      </div>
    </div>
  );
}
