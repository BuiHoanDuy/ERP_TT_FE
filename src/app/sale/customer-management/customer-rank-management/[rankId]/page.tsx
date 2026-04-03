"use client";

import { useSearchParams, useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useGetCustomersByRankQuery } from "@/store/features/customer/customerApi";
import { ColumnDef } from "@tanstack/react-table";
import { CustomerRankMember } from "@/types/customer";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { Input } from "@/components/ui/input";
import { useDataTable } from "@/hooks/use-data-table";
import dayjs from "dayjs";
import { IconUser } from "@tabler/icons-react";
import PageContainer from "@/components/layout/page-container";

export default function RankMembersPage() {
  const { rankId } = useParams<{ rankId: string }>();
  const searchParams = useSearchParams();
  const title = searchParams.get("title") ?? "";

  const [search, setSearch] = useState("");

  const { data } = useGetCustomersByRankQuery(
    rankId
      ? {
          rankId,
          pageNum: 1,
          pageSize: 10,
        }
      : ({} as any),
    { skip: !rankId }
  );

  const rows: CustomerRankMember[] = useMemo(() => {
    const payload = (data as any)?.data ?? {};
    const candidates = [
      payload,
      payload?.data,
      payload?.members,
      payload?.customers,
      payload?.items,
      payload?.rankMembers,
      payload?.result,
    ];
    const source = candidates.find((c: any) => Array.isArray(c)) as
      | any[]
      | undefined;
    const items: any[] = Array.isArray(source) ? source : [];

    return items.map((it: any) => ({
      customerId: it.customerId ?? it.customerID ?? it.id ?? it.customer_id,
      customerName:
        it.customerName ??
        it.name ??
        it.fullName ??
        it.full_name ??
        it.customer_name ??
        "",
      year: it.year ?? it.pointYear ?? it.accumulateYear,
      points: it.totalPoints ?? it.points ?? it.point ?? 0,
      lastUpdatedAt:
        it.lastUpdated ?? it.lastUpdatedAt ?? it.updatedAt ?? it.updated_on,
      note: it.note ?? it.remark ?? "",
    }));
  }, [data]);

  const filteredRows = useMemo(() => {
    if (!search) return rows;
    return rows.filter((row) =>
      row.customerName.toLowerCase().includes(search.toLowerCase())
    );
  }, [rows, search]);

  const total = (data as any)?.data?.pagination?.total ?? rows.length;

  const columns: ColumnDef<CustomerRankMember>[] = useMemo(
    () => [
      {
        id: "index",
        header: "STT",
        size: 50,
        cell: ({ row }) => <div>{row.index + 1}</div>,
      },
      {
        id: "customerName",
        accessorKey: "customerName",
        header: "TÊN KHÁCH HÀNG",
      },
      { id: "year", accessorKey: "year", header: "NĂM TÍCH ĐIỂM" },
      { id: "points", accessorKey: "points", header: "ĐIỂM" },
      {
        id: "lastUpdatedAt",
        accessorKey: "lastUpdatedAt",
        header: "CẬP NHẬT GẦN NHẤT",
        cell: ({ cell }) => {
          const v = cell.getValue() as string | undefined;
          return <div>{v ? dayjs(v).format("DD/MM/YYYY HH:mm") : "-"}</div>;
        },
      },
      { id: "note", accessorKey: "note", header: "GHI CHÚ" },
    ],
    []
  );

  const { table } = useDataTable<CustomerRankMember>({
    data: filteredRows,
    columns,
    pageCount: Math.ceil(total / 10),
  });

  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <IconUser className="h-8 w-8" />
            <h1 className="text-xl font-bold">
              Danh sách khách hàng thuộc hạng &quot;{title}&quot;
            </h1>
          </div>
          <DataTable table={table} totalRecords={filteredRows.length}>
            <DataTableToolbar
              table={table}
              leftChildren={
                <Input
                  placeholder="Tìm kiếm khách hàng..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-8 w-72"
                />
              }
            />
          </DataTable>
        </div>
      </div>
    </PageContainer>
  );
}
