"use client";

import React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Card, CardHeader } from "@/components/ui/card";

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  headerClassName?: string;
  showSeparator?: boolean;
}

export function CollapsibleSection({
  title,
  children,
  defaultOpen = true,
  className,
  headerClassName,
  showSeparator = false,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  return (
    <div className="w-full">
      <Card
        className={cn(
          "w-full h-full flex flex-col overflow-hidden border-2 border-primary/30",
          className
        )}
      >
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader
              className={cn(
                "bg-primary hover:brightness-95 cursor-pointer transition-colors py-2 px-3 border-b border-primary/30",
                headerClassName
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-primary-foreground uppercase">
                  {title}
                </h3>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-primary-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-primary-foreground" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="p-3 flex-1 bg-white">{children}</div>
          </CollapsibleContent>
        </Collapsible>
      </Card>
      {showSeparator && (
        <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent my-6"></div>
      )}
    </div>
  );
}
