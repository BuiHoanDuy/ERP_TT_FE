"use client";

import { ChevronRight } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Group {
  GroupName: string;
}

interface GroupListProps {
  groups: Group[];
  onSelect: (group: string) => void;
  selectedGroup: string;
}

export const GroupList = ({
  groups,
  onSelect,
  selectedGroup,
}: GroupListProps) => {
  return (
    <Card className="w-full sm:w-1/2 lg:w-1/4 h-[calc(100vh-200px)]">
      <CardContent className="pt-0 px-4 pb-4">
        <h3 className="text-base font-semibold mb-2">Nhóm loại danh mục</h3>
        <ScrollArea className="h-[calc(100vh-280px)] pr-2">
          <div className="space-y-1">
            {groups.map((group) => (
              <Button
                key={group.GroupName}
                variant={
                  selectedGroup === group.GroupName ? "secondary" : "ghost"
                }
                onClick={() => onSelect(group.GroupName)}
                className="w-full justify-between text-sm font-normal cursor-pointer"
              >
                <span>{group.GroupName}</span>
                <ChevronRight className="h-4 w-4 transition-transform" />
              </Button>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
