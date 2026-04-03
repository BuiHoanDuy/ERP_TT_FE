"use client";

import { useRouter, usePathname } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageContainer from "@/components/layout/page-container";
import { FileCog } from "lucide-react";

const PRODUCT_TABS = [
  {
    value: "categories",
    label: "Ngành hàng sản phẩm",
    path: "/sale/product-management/product-setting/categories",
  },
  {
    value: "Đơn vị sản phẩm",
    label: "Đơn vị sản phẩm",
    path: "/sale/product-management/product-setting/units",
  },
  {
    value: "classification",
    label: "Phân loại sản phẩm",
    path: "/sale/product-management/product-setting/classification",
  },
];

export default function ProductSettingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  // Determine current tab based on pathname
  const currentTab =
    PRODUCT_TABS.find((tab) => pathname.startsWith(tab.path))?.value || "units";

  const handleTabChange = (value: string) => {
    const tab = PRODUCT_TABS.find((tab) => tab.value === value);
    if (tab) {
      router.push(tab.path);
    }
  };

  return (
    <PageContainer>
      <div className="container py-1 space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 mb-1">
            <FileCog className="w-8 h-8" />
            Cài đặt thông số
          </h1>
          <p className="text-sm text-muted-foreground">
            Cho phép người dùng điều chỉnh phân loại và đơn vị sản phẩm
          </p>
        </div>

        <Tabs
          value={currentTab}
          onValueChange={handleTabChange}
          className="w-full"
        >
          <TabsList className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground">
            {PRODUCT_TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {children}
      </div>
    </PageContainer>
  );
}
