"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmailConfigForm } from "./components/email-config-form";

interface ChannelTab {
  value: string;
  label: string;
  disabled?: boolean;
}

const CHANNEL_TABS: ChannelTab[] = [{ value: "email", label: "Email" }];

export function NotificationChannelConfig() {
  return (
    <div className="w-full">
      <Tabs defaultValue="email" className="w-full">
        <TabsList className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground">
          {CHANNEL_TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              disabled={tab.disabled}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="email" className="mt-6">
          <EmailConfigForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
