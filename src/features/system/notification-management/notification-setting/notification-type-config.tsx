"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NotificationTypeForm } from "./components/notification-type-form";

interface NotificationType {
  value: string;
  label: string;
  title: string;
  description: string;
}

const NOTIFICATION_TYPES: NotificationType[] = [
  {
    value: "BUS_NOTI",
    label: "Nghiệp vụ",
    title: "THÔNG BÁO NGHIỆP VỤ",
    description: "Thông tin cài đặt thông báo nghiệp vụ",
  },
  {
    value: "SYS_NOTI",
    label: "Hệ thống",
    title: "THÔNG BÁO HỆ THỐNG",
    description: "Thông tin cài đặt thông báo hệ thống",
  },
  {
    value: "INT_NOTI",
    label: "Nội bộ",
    title: "THÔNG BÁO NỘI BỘ",
    description: "Thông tin cài đặt thông báo nội bộ",
  },
] as const;

export function NotificationTypeConfig() {
  return (
    <div className="w-full">
      <Tabs defaultValue={NOTIFICATION_TYPES[0].value} className="w-full">
        <TabsList className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground">
          {NOTIFICATION_TYPES.map((type) => (
            <TabsTrigger
              key={type.value}
              value={type.value}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              {type.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {NOTIFICATION_TYPES.map((type) => (
          <TabsContent key={type.value} value={type.value} className="mt-6">
            <NotificationTypeForm
              notificationType={type.value}
              typeInfo={type}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
