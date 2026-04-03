"use client";

import { IconTrendingUp } from "@tabler/icons-react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { month: "T1", branch_1: 186, branch_2: 80, branch_3: 100 },
  { month: "T2", branch_1: 305, branch_2: 200, branch_3: 150 },
  { month: "T3", branch_1: 237, branch_2: 120, branch_3: 120 },
  { month: "T4", branch_1: 73, branch_2: 190, branch_3: 100 },
  { month: "T5", branch_1: 209, branch_2: 130, branch_3: 100 },
  { month: "T6", branch_1: 214, branch_2: 140, branch_3: 100 },
];

const chartConfig = {
  orders: {
    label: "Orders",
  },
  branch_1: {
    label: "Phú Hòa",
    color: "var(--primary)",
  },
  branch_2: {
    label: "Ngô Quyền",
    color: "var(--primary)",
  },
  branch_3: {
    label: "Lái thiêu",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function AreaGraph() {
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Biểu đồ diễn biến</CardTitle>
        <CardDescription>
          Hiển thị tổng số đơn hàng trong 6 tháng qua
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <defs>
              <linearGradient id="fillDesktop" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={1.0}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillMobile" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-mobile)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-mobile)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Area
              dataKey="branch_1"
              type="natural"
              fill="url(#fillMobile)"
              stroke="var(--color-branch_1)"
              stackId="a"
            />
            <Area
              dataKey="branch_2"
              type="natural"
              fill="url(#fillDesktop)"
              stroke="var(--color-branch_2)"
              stackId="a"
            />
            <Area
              dataKey="branch_3"
              type="natural"
              fill="url(#fillDesktop)"
              stroke="var(--color-branch_3)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 leading-none font-medium">
              Tăng 5.2% trong tháng này <IconTrendingUp className="h-4 w-4" />
            </div>
            <div className="text-muted-foreground flex items-center gap-2 leading-none">
              Tháng 1 - Tháng 6 2024
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
