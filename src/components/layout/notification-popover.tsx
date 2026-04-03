"use client";

import { useEffect, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Notification } from "@/types/notification";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import Link from "next/link";
import { Separator } from "../ui/separator";
import { cn } from "@/lib/utils";
import { ScrollArea } from "../ui/scroll-area";
import allNotifications from "@/../public/data/notifications.json";

export function NotificationPopover() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const data: Notification[] = allNotifications as Notification[];
    // Sort notifications by date, newest first
    data.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setNotifications(data);
    setUnreadCount(data.filter((n) => !n.isRead).length);
  }, []);

  const handleMarkAllAsRead = () => {
    // Here you would typically call an API to mark all as read
    const updatedNotifications = notifications.map((n) => ({
      ...n,
      isRead: true,
    }));
    setNotifications(updatedNotifications);
    setUnreadCount(0);
  };

  const getNotificationsByType = (type: string) => {
    return notifications.filter((n) => n.type === type);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Icons.bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 md:w-96" align="end">
        <div className="flex items-center justify-between px-4 py-2">
          <h4 className="text-lg font-bold">Thông báo</h4>
          <Button variant="link" size="sm" onClick={handleMarkAllAsRead}>
            Đánh dấu tất cả là đã đọc
          </Button>
        </div>
        <Separator />
        <Tabs defaultValue="system" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="system">Hệ thống</TabsTrigger>
            <TabsTrigger value="news">Tin tức</TabsTrigger>
            <TabsTrigger value="promotion">Khuyến mãi</TabsTrigger>
          </TabsList>
          <ScrollArea className="h-96">
            <TabsContent value="system">
              <NotificationList
                notifications={getNotificationsByType("system")}
              />
            </TabsContent>
            <TabsContent value="news">
              <NotificationList
                notifications={getNotificationsByType("news")}
              />
            </TabsContent>
            <TabsContent value="promotion">
              <NotificationList
                notifications={getNotificationsByType("promotion")}
              />
            </TabsContent>
          </ScrollArea>
        </Tabs>
        <Separator />
        <div className="p-2 text-center">
          <Link href="/dashboard/notifications" passHref>
            <Button variant="link" onClick={() => setIsOpen(false)}>
              Xem tất cả thông báo
            </Button>
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function NotificationList({
  notifications,
}: {
  notifications: Notification[];
}) {
  if (notifications.length === 0) {
    return (
      <div className="text-center text-sm text-gray-500 p-4">
        Không có thông báo mới.
      </div>
    );
  }
  return (
    <div className="flex flex-col">
      {notifications.map((item) => (
        <div
          key={item.id}
          className={cn(
            "flex items-start gap-3 p-4 border-b",
            !item.isRead && "bg-blue-50"
          )}
        >
          <div className="mt-1">
            <Icons.bell className="h-5 w-5 text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm">{item.title}</p>
            <p className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(item.createdAt), {
                addSuffix: true,
                locale: vi,
              })}
            </p>
          </div>
          {!item.isRead && (
            <div className="h-2 w-2 rounded-full bg-blue-500 self-center"></div>
          )}
        </div>
      ))}
    </div>
  );
}
