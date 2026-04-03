"use client";

import OverViewLayout from "@/components/overview/overview-layout";
import { AreaGraph } from "@/components/overview/components/area-graph";
import { BarGraph } from "@/components/overview/components/bar-graph";
import { PieGraph } from "@/components/overview/components/pie-graph";
import { RecentSales } from "@/components/overview/components/recent-sales";
import { useAuth } from "@/lib/auth-context";
import { redirect } from "next/navigation";
import { useEffect } from "react";

export default function Dashboard() {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      redirect("/auth/sign-in");
    }
  }, [user, isLoading]);

  if (isLoading || !user) {
    return null;
  }

  return (
    <OverViewLayout
      sales={<RecentSales />}
      pie_stats={<PieGraph />}
      bar_stats={<BarGraph />}
      area_stats={<AreaGraph />}
    />
  );
}
