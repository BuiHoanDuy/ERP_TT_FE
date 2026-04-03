"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store/store";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { FunctionMenuItem } from "@/types/menu";
import { OrgSwitcher } from "./org-switcher";
import { SidebarMenuItem } from "@/components/menu/sidebar-menu-item";
import { useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEffect } from "react";
import {
  setOpenLevel1Items,
  setOpenLevel2Items,
  setSelectedLevel2,
} from "@/store/slices/menuSlice";
import { ChevronRight } from "lucide-react";

interface AppSidebarProps {
  navItems: FunctionMenuItem[];
  isLoading: boolean;
  isError: boolean;
}

export default function AppSidebar({
  navItems,
  isLoading,
  isError,
}: AppSidebarProps) {
  const dispatch = useDispatch();
  const { openLevel1Items, openLevel2Items, selectedLevel2 } = useSelector(
    (state: RootState) => state.menu
  );
  const { state } = useSidebar();

  const updatedNavItems: FunctionMenuItem[] = [
    {
      title: "Trang chủ",
      url: "/dashboard",
    },
    ...navItems,
  ];

  useEffect(() => {
    if (updatedNavItems.length > 0 && openLevel1Items.length === 0) {
      dispatch(setOpenLevel1Items([updatedNavItems[0].title]));
    }
  }, [updatedNavItems, dispatch]);

  if (!useSelector((state: RootState) => state.auth.user)) return null;

  return (
    <Sidebar
      collapsible="icon"
      className="flex-shrink-0 bg-white border-r border-gray-200 h-screen font-sans transition-all duration-300"
    >
      <SidebarHeader
        className={state === "collapsed" ? "flex justify-center p-2" : "p-4"}
      >
        <OrgSwitcher collapsed={state === "collapsed"} />
      </SidebarHeader>

      <SidebarContent
        style={{
          overflowX: "hidden",
          overflowY: "auto",
          scrollbarWidth: "none",
        }}
        className="overflow-x-hidden"
      >
        {state === "expanded" ? (
          <div className="px-2 py-1 flex flex-col gap-y-1">
            {isLoading && (
              <div className="px-4 py-1.5 text-gray-500 text-sm">
                Đang tải menu...
              </div>
            )}
            {isError && (
              <div className="px-4 py-1.5 text-red-500 text-sm">
                Lỗi tải menu
              </div>
            )}
            {updatedNavItems.map((level1Item) => (
              <div key={level1Item.title}>
                <SidebarMenuItem
                  item={level1Item}
                  isSelected={openLevel1Items.includes(level1Item.title)}
                  onSelect={() => {
                    const newOpenItems = new Set(openLevel1Items);
                    if (newOpenItems.has(level1Item.title)) {
                      newOpenItems.delete(level1Item.title);
                    } else {
                      newOpenItems.add(level1Item.title);
                    }
                    dispatch(setOpenLevel1Items(Array.from(newOpenItems)));
                  }}
                />
                {openLevel1Items.includes(level1Item.title) && (
                  <div
                  // className="bg-gray-100 rounded"
                  >
                    {level1Item.items?.map((level2Item) => (
                      <div key={level2Item.title}>
                        <SidebarMenuItem
                          item={level2Item}
                          className="bg-[#00000005]"
                          isSelected={openLevel2Items.includes(
                            level2Item.title
                          )}
                          onSelect={() => {
                            const newOpenLevel2Items = new Set(openLevel2Items);
                            if (newOpenLevel2Items.has(level2Item.title)) {
                              newOpenLevel2Items.delete(level2Item.title);
                            } else {
                              newOpenLevel2Items.add(level2Item.title);
                            }
                            dispatch(
                              setOpenLevel2Items(Array.from(newOpenLevel2Items))
                            );
                          }}
                          level={2}
                        />

                        {/* Level 3 block */}
                        {openLevel2Items.includes(level2Item.title) && (
                          <div className="bg-[#3636360f]">
                            {level2Item.items?.map((level3Item) => (
                              <SidebarMenuItem
                                key={level3Item.title}
                                item={level3Item}
                                className="cursor-pointer"
                                isSelected={selectedLevel2 === level3Item.title}
                                onSelect={() =>
                                  dispatch(setSelectedLevel2(level3Item.title))
                                }
                                level={3}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-2 flex flex-col items-center gap-y-2">
            {updatedNavItems.map((level1Item) => (
              <Tooltip key={level1Item.title}>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newOpenItems = new Set(openLevel1Items);
                      if (newOpenItems.has(level1Item.title)) {
                        newOpenItems.delete(level1Item.title);
                      } else {
                        newOpenItems.add(level1Item.title);
                      }
                      dispatch(setOpenLevel1Items(Array.from(newOpenItems)));
                    }}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors duration-200"
                  >
                    {level1Item.icon || (
                      <ChevronRight className="h-5 w-5 text-gray-500" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  className="max-w-xs rounded bg-blue-100 text-gray-800 shadow-md"
                >
                  {level1Item.title}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        )}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
