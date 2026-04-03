import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Laptop, Smartphone, Monitor } from "lucide-react";
import { Device } from "../device-management-page";

function getDeviceIcon(type: Device["type"]) {
  switch (type) {
    case "mobile":
      return <Smartphone className="text-blue-500" />;
    case "laptop":
      return <Laptop className="text-blue-500" />;
    default:
      return <Monitor className="text-blue-500" />;
  }
}

export default function DeviceItem({
  device,
  onRevoke,
}: {
  device: Device;
  onRevoke: (device: Device) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg px-4 py-3 hover:bg-muted/50 transition group border-b last:border-b-0">
      <div className="flex items-center gap-3 min-w-0">
        {getDeviceIcon(device.type)}
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-medium truncate max-w-[180px]">
              {device.name}
            </span>
            {device.isCurrent && (
              <Badge variant="outline" className="text-green-600">
                Thiết bị này
              </Badge>
            )}
          </div>
          <span className="text-xs text-muted-foreground truncate">
            IP: {device.ip} • Lần cuối truy cập: {device.lastAccess}
          </span>
        </div>
      </div>
      <Button
        size="sm"
        disabled={device.isCurrent}
        onClick={() => onRevoke(device)}
        className="bg-gray-100 text-red-600 border border-gray-300 shadow-none"
      >
        Thu hồi
      </Button>
    </div>
  );
}
