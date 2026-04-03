"use client";

import {
  SidebarMenuItem as BaseSidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronRight, ChevronDown } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { FunctionMenuItem } from "@/types/menu";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import {
  setSelectedLevel2,
  setSelectedLevel3,
  setLevel3Items,
} from "@/store/slices/menuSlice";
import Link from "next/link";

interface SidebarMenuItemProps {
  item: FunctionMenuItem;
  className?: string;
  isSelected?: boolean;
  onSelect?: () => void;
  level?: number;
  showChevron?: boolean;
  isActive?: boolean;
}

export function SidebarMenuItem({
  item,
  className,
  isSelected,
  onSelect,
  level = 1,
  showChevron = false,
}: SidebarMenuItemProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const { selectedLevel3 } = useSelector((state: RootState) => state.menu);
  const hasChildren = item.items && item.items.length > 0;
  const isActiveOrParent = item.url ? pathname.startsWith(item.url) : false;
  const isCurrentItemActive = pathname === item.url;

  const isParentOfSelectedLevel3 =
    selectedLevel3 &&
    level < 3 &&
    item.items?.some(
      (child) =>
        child.title === selectedLevel3 ||
        child.items?.some((grandchild) => grandchild.title === selectedLevel3)
    );

  const buttonStyles = cn(
    "flex items-center w-full text-sm py-2 px-4 h-9 transition-all duration-200 cursor-pointer",
    "hover:bg-gray-200 hover:text-gray-900",
    level === 1 && "text-gray-800",
    level === 2 && "text-gray-800 pl-[28px]",
    level === 3 && "text-gray-800 pl-[48px] mt-0.5",
    {
      "!bg-[#e1ffcc] rounded-md !text-[#5dc314]": isCurrentItemActive,
      "text-blue-600 font-semibold": isActiveOrParent && !isCurrentItemActive,
      "text-[#5dc314]": isParentOfSelectedLevel3 && level >= 1,
    }
  );

  const textStyles = cn(
    "flex-1 truncate",
    level === 1 && "text-sm",
    level === 2 && "text-sm",
    level === 3 && "text-sm"
  );

  const iconStyles = cn(
    "mr-2",
    level === 1 && "h-5 w-5",
    level === 2 && "h-4 w-4",
    level === 3 && "h-4 w-4"
  );

  const handleClick = () => {
    if (item.url) {
      router.push(item.url);
      if (level === 3 || level === 1) {
        dispatch(setSelectedLevel2(item.title));
        dispatch(setSelectedLevel3(item.title));
        dispatch(setLevel3Items(item.items || []));
      }
    }
    onSelect?.();
  };

  if (hasChildren) {
    return (
      <Collapsible
        defaultOpen={isActiveOrParent}
        className={cn("group/collapsible", className)}
      >
        <BaseSidebarMenuItem className="list-none">
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              isActive={level === 3 && pathname === item.url}
              onClick={onSelect}
              className={buttonStyles}
            >
              {item.icon && <span className={iconStyles}>{item.icon}</span>}
              <span className={textStyles}>{item.title}</span>
              {(showChevron || hasChildren) &&
                (isSelected ? (
                  <ChevronDown className="h-4 w-4 ml-auto text-gray-400 transition-transform duration-200" />
                ) : (
                  <ChevronRight className="h-4 w-4 ml-auto text-gray-400 transition-transform duration-200" />
                ))}
            </SidebarMenuButton>
          </CollapsibleTrigger>
        </BaseSidebarMenuItem>
      </Collapsible>
    );
  }

  return (
    <BaseSidebarMenuItem className={cn("list-none", className)}>
      <SidebarMenuButton
        isActive={level === 3 && pathname === item.url}
        onClick={handleClick}
        className={buttonStyles}
      >
        {item.icon && <span className={iconStyles}>{item.icon}</span>}
        <Link href={item.url} className={textStyles}>
          {item.title}
        </Link>
      </SidebarMenuButton>
    </BaseSidebarMenuItem>
  );
}
