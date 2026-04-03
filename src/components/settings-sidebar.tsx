"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icons } from "./icons";
import { sidebarSettingsItems } from "@/constants/data";

export default function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col p-4 border-r h-full">
      {sidebarSettingsItems.map((item) => {
        const Icon = item.icon
          ? Icons[item.icon as keyof typeof Icons]
          : Icons.logo;
        return (
          <Link
            key={item.url}
            href={item.url || "/"}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium flex items-center gap-2 mb-2",
              pathname === item.url
                ? "bg-muted text-foreground"
                : "hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
