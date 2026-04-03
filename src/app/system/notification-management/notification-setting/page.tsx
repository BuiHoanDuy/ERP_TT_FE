import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PageContainer from "@/components/layout/page-container";
import { MonitorCog } from "lucide-react";
import { NotificationTypeConfig } from "@/features/system/notification-management/notification-setting/notification-type-config";
import { NotificationChannelConfig } from "@/features/system/notification-management/notification-setting/notification-channel-config";

export const metadata = {
  title: "Cài đặt thông báo",
};

export default function NotificationSettingPage() {
  return (
    <PageContainer>
      <div className="container mx-auto min-w-full py-1">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <MonitorCog className="w-8 h-8" />
          Cài đặt thông báo
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          Thông tin cài đặt các loại thông báo chung
        </p>
        <div className="space-y-12">
          <Card className="border border-muted-foreground/20 shadow-sm bg-background">
            <CardHeader className="pb-3 bg-muted/10">
              <CardTitle className="text-2xl font-bold">
                CẤU HÌNH LOẠI THÔNG BÁO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <NotificationTypeConfig />
            </CardContent>
          </Card>

          <Card className="border border-muted-foreground/20 shadow-sm bg-background">
            <CardHeader className="pb-3 bg-muted/10">
              <CardTitle className="text-2xl font-bold">
                CẤU HÌNH KÊNH GỬI THÔNG BÁO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <NotificationChannelConfig />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
