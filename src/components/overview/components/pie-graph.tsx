"use client";

import * as React from "react";
import { IconTrendingUp } from "@tabler/icons-react";
import { Label, Pie, PieChart } from "recharts";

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
  { category: "operations", amount: 275000000, fill: "var(--primary)" },
  { category: "payroll", amount: 200000000, fill: "var(--primary-light)" },
  { category: "marketing", amount: 87000000, fill: "var(--primary-lighter)" },
  { category: "utilities", amount: 73000000, fill: "var(--primary)" },
  { category: "other", amount: 90000000, fill: "var(--primary)" },
];

const chartConfig = {
  amount: {
    label: "Amount",
  },
  operations: {
    label: "Vận hành",
    color: "var(--primary)",
  },
  payroll: {
    label: "Lương",
    color: "var(--primary)",
  },
  marketing: {
    label: "Quảng cáo",
    color: "var(--primary)",
  },
  utilities: {
    label: "Tiện ích",
    color: "var(--primary)",
  },
  other: {
    label: "Khác",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function PieGraph() {
  const totalExpenses = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.amount, 0);
  }, []);

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Chi phí theo danh mục</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            Phân bổ chi phí theo danh mục trong 6 tháng qua
          </span>
          <span className="@[540px]/card:hidden">Phân bổ chi phí</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square h-[400px]"
        >
          <PieChart>
            <defs>
              {["operations", "payroll", "marketing", "utilities", "other"].map(
                (category, index) => (
                  <linearGradient
                    key={category}
                    id={`fill${category}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--primary)"
                      stopOpacity={1 - index * 0.15}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--primary)"
                      stopOpacity={0.8 - index * 0.15}
                    />
                  </linearGradient>
                )
              )}
            </defs>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData.map((item) => ({
                ...item,
                fill: `url(#fill${item.category})`,
              }))}
              dataKey="amount"
              nameKey="category"
              innerRadius={110}
              strokeWidth={2}
              stroke="var(--background)"
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          {totalExpenses.toLocaleString()}đ
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground text-sm"
                        >
                          Tổng chi phí
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>

      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Chi phí vận hành chiếm{" "}
          {((chartData[0].amount / totalExpenses) * 100).toFixed(1)}%{" "}
          <IconTrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Dựa trên dữ liệu từ tháng 1 - tháng 6 2024
        </div>
      </CardFooter>
    </Card>
  );
}
