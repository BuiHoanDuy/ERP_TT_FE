"use client";
import React, { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader as DialogHeaderUI,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import DeviceItem from "./components/DeviceItem";
import { Button } from "@/components/ui/button";

export interface Device {
  id: string;
  name: string;
  ip: string;
  lastAccess: string;
  isCurrent: boolean;
  type: "desktop" | "mobile" | "laptop";
}

const initialDevices: Device[] = [
  {
    id: "1",
    name: "Chrome on Windows 11",
    ip: "118.70.123.45",
    lastAccess: "Vừa xong",
    isCurrent: true,
    type: "laptop",
  },
  {
    id: "2",
    name: "iPhone 15 Pro Max",
    ip: "27.72.100.12",
    lastAccess: "2 ngày trước",
    isCurrent: false,
    type: "mobile",
  },
  {
    id: "3",
    name: "Safari on macOS Sonoma",
    ip: "1.53.255.10",
    lastAccess: "1 tuần trước",
    isCurrent: false,
    type: "desktop",
  },
];

export default function DeviceManagementPage() {
  const [devices, setDevices] = useState<Device[]>(initialDevices);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleRevoke = (device: Device) => {
    setSelectedDevice(device);
    setModalOpen(true);
  };

  const handleConfirmRevoke = () => {
    if (selectedDevice) {
      setDevices(devices.filter((d) => d.id !== selectedDevice.id));
    }
    setModalOpen(false);
    setSelectedDevice(null);
  };

  const handleCancelRevoke = () => {
    setModalOpen(false);
    setSelectedDevice(null);
  };

  return (
    <div className="flex justify-center items-center min-h-[60vh] bg-muted/30 py-10">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Thiết bị đã đăng nhập</CardTitle>
          <CardDescription>
            Quản lý và thu hồi quyền truy cập từ các thiết bị đã đăng nhập vào
            tài khoản của bạn.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {devices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground gap-2">
              <span className="text-2xl font-semibold">Oops</span>
              <span className="text-base">Bạn chưa lưu thiết bị nào cả</span>
            </div>
          ) : (
            devices.map((device) => (
              <DeviceItem
                key={device.id}
                device={device}
                onRevoke={handleRevoke}
              />
            ))
          )}
        </CardContent>
      </Card>
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeaderUI>
            <DialogTitle>Xác nhận Thu hồi</DialogTitle>
            <DialogDescription>
              {selectedDevice && (
                <>
                  Bạn có chắc chắn muốn đăng xuất khỏi thiết bị &quot;
                  <b>{selectedDevice.name}</b>&quot;? Mọi phiên làm việc trên
                  thiết bị này sẽ bị chấm dứt.
                </>
              )}
            </DialogDescription>
          </DialogHeaderUI>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelRevoke}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleConfirmRevoke}>
              Xác nhận Thu hồi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
