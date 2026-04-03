"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

export const description = "An interactive bar chart";

const chartData = [
  { date: "2024-04-01", branch_1: 222, branch_2: 150, branch_3: 412 },
  { date: "2024-04-02", branch_1: 97, branch_2: 180, branch_3: 123 },
  { date: "2024-04-03", branch_1: 167, branch_2: 120, branch_3: 501 },
  { date: "2024-04-04", branch_1: 242, branch_2: 260, branch_3: 278 },
  { date: "2024-04-05", branch_1: 373, branch_2: 290, branch_3: 315 },
  { date: "2024-04-06", branch_1: 301, branch_2: 340, branch_3: 95 },
  { date: "2024-04-07", branch_1: 245, branch_2: 180, branch_3: 488 },
  { date: "2024-04-08", branch_1: 409, branch_2: 320, branch_3: 176 },
  { date: "2024-04-09", branch_1: 59, branch_2: 110, branch_3: 204 },
  { date: "2024-04-10", branch_1: 261, branch_2: 190, branch_3: 531 },
  { date: "2024-04-11", branch_1: 327, branch_2: 350, branch_3: 345 },
  { date: "2024-04-12", branch_1: 292, branch_2: 210, branch_3: 401 },
  { date: "2024-04-13", branch_1: 342, branch_2: 380, branch_3: 250 },
  { date: "2024-04-14", branch_1: 137, branch_2: 220, branch_3: 119 },
  { date: "2024-04-15", branch_1: 120, branch_2: 170, branch_3: 382 },
  { date: "2024-04-16", branch_1: 138, branch_2: 190, branch_3: 444 },
  { date: "2024-04-17", branch_1: 446, branch_2: 360, branch_3: 157 },
  { date: "2024-04-18", branch_1: 364, branch_2: 410, branch_3: 299 },
  { date: "2024-04-19", branch_1: 243, branch_2: 180, branch_3: 510 },
  { date: "2024-04-20", branch_1: 89, branch_2: 150, branch_3: 198 },
  { date: "2024-04-21", branch_1: 137, branch_2: 200, branch_3: 421 },
  { date: "2024-04-22", branch_1: 224, branch_2: 170, branch_3: 333 },
  { date: "2024-04-23", branch_1: 138, branch_2: 230, branch_3: 245 },
  { date: "2024-04-24", branch_1: 387, branch_2: 290, branch_3: 88 },
  { date: "2024-04-25", branch_1: 215, branch_2: 250, branch_3: 472 },
  { date: "2024-04-26", branch_1: 75, branch_2: 130, branch_3: 305 },
  { date: "2024-04-27", branch_1: 383, branch_2: 420, branch_3: 149 },
  { date: "2024-04-28", branch_1: 122, branch_2: 180, branch_3: 525 },
  { date: "2024-04-29", branch_1: 315, branch_2: 240, branch_3: 281 },
  { date: "2024-04-30", branch_1: 454, branch_2: 380, branch_3: 399 },
  { date: "2024-05-01", branch_1: 165, branch_2: 220, branch_3: 450 },
  { date: "2024-05-02", branch_1: 293, branch_2: 310, branch_3: 188 },
  { date: "2024-05-03", branch_1: 247, branch_2: 190, branch_3: 234 },
  { date: "2024-05-04", branch_1: 385, branch_2: 420, branch_3: 491 },
  { date: "2024-05-05", branch_1: 481, branch_2: 390, branch_3: 130 },
  { date: "2024-05-06", branch_1: 498, branch_2: 520, branch_3: 541 },
  { date: "2024-05-07", branch_1: 388, branch_2: 300, branch_3: 202 },
  { date: "2024-05-08", branch_1: 149, branch_2: 210, branch_3: 378 },
  { date: "2024-05-09", branch_1: 227, branch_2: 180, branch_3: 467 },
  { date: "2024-05-10", branch_1: 293, branch_2: 330, branch_3: 112 },
  { date: "2024-05-11", branch_1: 335, branch_2: 270, branch_3: 256 },
  { date: "2024-05-12", branch_1: 197, branch_2: 240, branch_3: 391 },
  { date: "2024-05-13", branch_1: 197, branch_2: 160, branch_3: 183 },
  { date: "2024-05-14", branch_1: 448, branch_2: 490, branch_3: 509 },
  { date: "2024-05-15", branch_1: 473, branch_2: 380, branch_3: 217 },
  { date: "2024-05-16", branch_1: 338, branch_2: 400, branch_3: 365 },
  { date: "2024-05-17", branch_1: 499, branch_2: 420, branch_3: 481 },
  { date: "2024-05-18", branch_1: 315, branch_2: 350, branch_3: 142 },
  { date: "2024-05-19", branch_1: 235, branch_2: 180, branch_3: 277 },
  { date: "2024-05-20", branch_1: 177, branch_2: 230, branch_3: 311 },
  { date: "2024-05-21", branch_1: 82, branch_2: 140, branch_3: 432 },
  { date: "2024-05-22", branch_1: 81, branch_2: 120, branch_3: 167 },
  { date: "2024-05-23", branch_1: 252, branch_2: 290, branch_3: 529 },
  { date: "2024-05-24", branch_1: 294, branch_2: 220, branch_3: 222 },
  { date: "2024-05-25", branch_1: 201, branch_2: 250, branch_3: 374 },
  { date: "2024-05-26", branch_1: 213, branch_2: 170, branch_3: 91 },
  { date: "2024-05-27", branch_1: 420, branch_2: 460, branch_3: 499 },
  { date: "2024-05-28", branch_1: 233, branch_2: 190, branch_3: 153 },
  { date: "2024-05-29", branch_1: 78, branch_2: 130, branch_3: 290 },
  { date: "2024-05-30", branch_1: 340, branch_2: 280, branch_3: 340 },
  { date: "2024-05-31", branch_1: 178, branch_2: 230, branch_3: 418 },
  { date: "2024-06-01", branch_1: 178, branch_2: 200, branch_3: 129 },
  { date: "2024-06-02", branch_1: 470, branch_2: 410, branch_3: 538 },
  { date: "2024-06-03", branch_1: 103, branch_2: 160, branch_3: 200 },
  { date: "2024-06-04", branch_1: 439, branch_2: 380, branch_3: 369 },
  { date: "2024-06-05", branch_1: 88, branch_2: 140, branch_3: 105 },
  { date: "2024-06-06", branch_1: 294, branch_2: 250, branch_3: 427 },
  { date: "2024-06-07", branch_1: 323, branch_2: 370, branch_3: 261 },
  { date: "2024-06-08", branch_1: 385, branch_2: 320, branch_3: 395 },
  { date: "2024-06-09", branch_1: 438, branch_2: 480, branch_3: 512 },
  { date: "2024-06-10", branch_1: 155, branch_2: 200, branch_3: 177 },
  { date: "2024-06-11", branch_1: 92, branch_2: 150, branch_3: 238 },
  { date: "2024-06-12", branch_1: 492, branch_2: 420, branch_3: 480 },
  { date: "2024-06-13", branch_1: 81, branch_2: 130, branch_3: 99 },
  { date: "2024-06-14", branch_1: 426, branch_2: 380, branch_3: 441 },
  { date: "2024-06-15", branch_1: 307, branch_2: 350, branch_3: 301 },
  { date: "2024-06-16", branch_1: 371, branch_2: 310, branch_3: 249 },
  { date: "2024-06-17", branch_1: 475, branch_2: 520, branch_3: 549 },
  { date: "2024-06-18", branch_1: 107, branch_2: 170, branch_3: 191 },
  { date: "2024-06-19", branch_1: 341, branch_2: 290, branch_3: 322 },
  { date: "2024-06-20", branch_1: 408, branch_2: 450, branch_3: 475 },
  { date: "2024-06-21", branch_1: 169, branch_2: 210, branch_3: 135 },
  { date: "2024-06-22", branch_1: 317, branch_2: 270, branch_3: 388 },
  { date: "2024-06-23", branch_1: 480, branch_2: 530, branch_3: 500 },
  { date: "2024-06-24", branch_1: 132, branch_2: 180, branch_3: 162 },
  { date: "2024-06-25", branch_1: 141, branch_2: 190, branch_3: 288 },
  { date: "2024-06-26", branch_1: 434, branch_2: 380, branch_3: 411 },
  { date: "2024-06-27", branch_1: 448, branch_2: 490, branch_3: 495 },
  { date: "2024-06-28", branch_1: 149, branch_2: 200, branch_3: 144 },
  { date: "2024-06-29", branch_1: 103, branch_2: 160, branch_3: 219 },
  { date: "2024-06-30", branch_1: 446, branch_2: 400, branch_3: 462 },
];

const chartConfig = {
  views: {
    label: "Doanh thu",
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
  error: {
    label: "Error",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function BarGraph() {
  const [activeChart, setActiveChart] =
    React.useState<keyof typeof chartConfig>("branch_1");

  const total = React.useMemo(
    () => ({
      branch_1: chartData.reduce((acc, curr) => acc + curr.branch_1, 0),
      branch_2: chartData.reduce((acc, curr) => acc + curr.branch_2, 0),
      branch_3: chartData.reduce((acc, curr) => acc + curr.branch_3, 0),
    }),
    []
  );

  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  React.useEffect(() => {
    if (activeChart === "error") {
      throw new Error("Mocking Error");
    }
  }, [activeChart]);

  if (!isClient) {
    return null;
  }

  return (
    <Card className="@container/card !pt-3">
      <CardHeader className="flex flex-col items-stretch space-y-0 border-b !p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 !py-0">
          <CardTitle>Biểu đồ cột</CardTitle>
          <CardDescription>
            <span className="hidden @[540px]/card:block">
              Tổng doanh thu trong 3 tháng qua
            </span>
            <span className="@[540px]/card:hidden">3 tháng qua</span>
          </CardDescription>
        </div>
        <div className="flex">
          {["branch_1", "branch_2", "branch_3"].map((key) => {
            const chart = key as keyof typeof chartConfig;
            if (!chart || total[key as keyof typeof total] === 0) return null;
            return (
              <button
                key={chart}
                data-active={activeChart === chart}
                className="data-[active=true]:bg-primary/5 hover:bg-primary/5 relative flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left transition-colors duration-200 even:border-l sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
                onClick={() => setActiveChart(chart)}
              >
                <span className="text-muted-foreground text-xs">
                  {chartConfig[chart].label}
                </span>
                <span className="text-lg leading-none font-bold sm:text-3xl">
                  {total[key as keyof typeof total]?.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <BarChart
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <defs>
              <linearGradient id="fillBar" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--primary)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="100%"
                  stopColor="var(--primary)"
                  stopOpacity={0.2}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("vi-VN", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <ChartTooltip
              cursor={{ fill: "var(--primary)", opacity: 0.1 }}
              content={
                <ChartTooltipContent
                  className="w-[150px]"
                  nameKey="views"
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                  }}
                />
              }
            />
            <Bar
              dataKey={activeChart}
              fill="url(#fillBar)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
