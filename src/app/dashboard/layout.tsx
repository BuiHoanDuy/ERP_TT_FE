"use client";
import PageContainer from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IconTrendingUp } from "@tabler/icons-react";
import React, { useEffect } from "react";
import SectionLayout from "@/components/layout/section-layout";
import { useRegisterPosMutation } from "@/store/features/shift/shiftApi";
import { detectAppName } from "@/lib/utils";
import { safeLocalStorage } from "@/utils/localStorage";
import { useRouter } from "next/navigation";

export default function DashboardLayout({
  children,
  sales,
  pie_stats,
  bar_stats,
  area_stats,
}: {
  children: React.ReactNode;
  sales: React.ReactNode;
  pie_stats: React.ReactNode;
  bar_stats: React.ReactNode;
  area_stats: React.ReactNode;
}) {
  useEffect(() => {
    document.title = "Trang chủ";
  }, []);

  const [registerPos, { isLoading }] = useRegisterPosMutation();
  const router = useRouter();

  const handleGoToPos = async () => {
    try {
      const deviceName = detectAppName(navigator.userAgent) || "Unknown Device";
      const res = await registerPos({ deviceName }).unwrap();
      const posId = (res as any)?.posId ?? (res as any)?.data?.posId;
      if (!posId) throw new Error("Không nhận được posId từ server");
      safeLocalStorage.setItem("posId", posId);
      router.push(`/pos?posId=${posId}`);
    } catch (err: any) {
      // Hiển thị lỗi rõ ràng
      const message = err?.data?.message || err?.message || JSON.stringify(err);
      // eslint-disable-next-line no-console
      console.error("Register POS failed:", err);
      alert(`Lỗi đăng ký POS: ${message}`);
    }
  };

  return (
    <SectionLayout>
      <PageContainer>
        <div className="flex flex-1 flex-col space-y-2">
          <div className="flex items-center justify-between space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">
              Xin chào, Chào mừng trở lại 👋
            </h2>
            <Button
              variant="default"
              onClick={handleGoToPos}
              disabled={isLoading}
            >
              Đi tới máy pos
            </Button>
          </div>
          <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs md:grid-cols-2 lg:grid-cols-4">
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Doanh thu tháng</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  714.000.000đ
                </CardTitle>
                <CardAction>
                  <Badge variant="outline">
                    <IconTrendingUp />
                    +17.2%
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">
                  Tăng 17.2% so với tháng trước{" "}
                  <IconTrendingUp className="size-4" />
                </div>
                <div className="text-muted-foreground">
                  Doanh thu tháng 6/2024
                </div>
              </CardFooter>
            </Card>

            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Chi phí tháng</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  540.000.000đ
                </CardTitle>
                <CardAction>
                  <Badge variant="outline" className="text-destructive">
                    <IconTrendingUp />
                    +1.9%
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">
                  Tăng 1.9% so với tháng trước{" "}
                  <IconTrendingUp className="size-4" />
                </div>
                <div className="text-muted-foreground">
                  Chi phí tháng 6/2024
                </div>
              </CardFooter>
            </Card>

            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Lợi nhuận tháng</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  174.000.000đ
                </CardTitle>
                <CardAction>
                  <Badge variant="outline">
                    <IconTrendingUp />
                    +89.1%
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">
                  Tăng 89.1% so với tháng trước{" "}
                  <IconTrendingUp className="size-4" />
                </div>
                <div className="text-muted-foreground">
                  Lợi nhuận tháng 6/2024
                </div>
              </CardFooter>
            </Card>

            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Tỷ suất lợi nhuận</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  24.4%
                </CardTitle>
                <CardAction>
                  <Badge variant="outline">
                    <IconTrendingUp />
                    +8.9%
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">
                  Tăng 8.9% so với tháng trước{" "}
                  <IconTrendingUp className="size-4" />
                </div>
                <div className="text-muted-foreground">
                  Tỷ suất lợi nhuận tháng 6/2024
                </div>
              </CardFooter>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7">
            <div className="col-span-4">{bar_stats}</div>
            <div className="col-span-4 md:col-span-3">{sales}</div>
            <div className="col-span-4">{area_stats}</div>
            <div className="col-span-4 md:col-span-3">{pie_stats}</div>
          </div>
          {children}
        </div>
      </PageContainer>
    </SectionLayout>
  );
}
