"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface OrgSwitcherProps {
  collapsed?: boolean;
}

export function OrgSwitcher({ collapsed = false }: OrgSwitcherProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push("/dashboard");
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className={`data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground
 ${collapsed ? "justify-center" : ""}`}
              onClick={handleClick}
            >
              {collapsed ? (
                <Image
                  src="/images/logo.png"
                  alt="Hoàn Duy Webiste Logo"
                  width={32}
                  height={32}
                  className="object-contain cursor-pointer"
                  onClick={handleClick}
                />
              ) : (
                <Image
                  src="/images/logo.png"
                  alt="Hoàn Duy Webiste Logo"
                  width={180}
                  height={60}
                  className="object-contain h-[80px] w-full cursor-pointer p-2"
                  onClick={handleClick}
                />
              )}
            </SidebarMenuButton>
          </TooltipTrigger>
          {collapsed && (
            <TooltipContent
              side="right"
              className="max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
            >
              <span className="font-semibold">Hoàn Duy Webiste</span>
            </TooltipContent>
          )}
        </Tooltip>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
