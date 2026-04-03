"use client";

import AppSidebar from "@/components/app-sidebar";
import KBar from "@/components/kbar";
import Header from "@/components/layout/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useAuthStore } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDynamicNavItems } from "@/hooks/useMenu";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import {
  setLevel3Items,
  setSelectedLevel2,
  setSelectedLevel3,
} from "@/store/slices/menuSlice";

export default function SectionLayout({
  children,
  hideBreadcrumbs = false,
}: {
  children: React.ReactNode;
  hideBreadcrumbs?: boolean;
}) {
  const [isClient, setIsClient] = useState(false);
  const { user, isLoading } = useAuthStore();
  const router = useRouter();
  const dispatch = useDispatch();
  const { selectedLevel2, level3Items } = useSelector(
    (state: RootState) => state.menu
  );

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { navItems, isLoading: isMenuLoading, isError } = useDynamicNavItems();

  useEffect(() => {
    if (!selectedLevel2 || !navItems?.length) {
      if (level3Items.length !== 0) {
        dispatch(setLevel3Items([]));
        dispatch(setSelectedLevel3(null));
      }
      return;
    }
    const level1Item = navItems.find((item) =>
      item.items?.some((child) => child.title === selectedLevel2)
    );
    const level2Items = level1Item?.items || [];
    const level2Item = level2Items.find(
      (item) => item.title === selectedLevel2
    );
    const newLevel3Items = level2Item?.items || [];
    if (JSON.stringify(level3Items) !== JSON.stringify(newLevel3Items)) {
      dispatch(setLevel3Items(newLevel3Items));
      dispatch(setSelectedLevel3(null));
    }
  }, [selectedLevel2, navItems, dispatch]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isLoading && !user && isClient) {
      router.replace("/auth/sign-in");
    }
  }, [user, isLoading, isClient, router]);

  if (!isClient || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <KBar>
      <SidebarProvider
        open={sidebarOpen}
        onOpenChange={(open) => {
          setSidebarOpen(open);
          if (!open) {
            dispatch(setSelectedLevel2(null));
            dispatch(setSelectedLevel3(null));
            dispatch(setLevel3Items([]));
          }
        }}
      >
        <AppSidebar
          navItems={navItems}
          isLoading={isMenuLoading}
          isError={isError}
        />
        <SidebarInset>
          <Header hideBreadcrumbs={hideBreadcrumbs} />
          <div className="flex-1 px-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </KBar>
  );
}
