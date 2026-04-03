"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  User2,
  Home,
  Keyboard,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { usePosHeaderInfo } from "@/app/(pos)/hooks/use-pos-header-info";
import ShortcutModal from "@/app/(pos)/components/modal/shortcut-modal";
import { useRegisterShortcut } from "@/app/(pos)/hooks/use-pos-shortcuts";

export default function PosRightControls() {
  const { shopAddress, employeeName } = usePosHeaderInfo();
  const [shortcutModalOpen, setShortcutModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const toggleFullscreen = async () => {
    try {
      if (typeof document === "undefined") return;
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch (e) {}
  };

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useRegisterShortcut("F11", toggleFullscreen, [isFullscreen]);

  return (
    <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
      <div
        className="hidden items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-xs sm:gap-2 sm:px-3 sm:py-1.5 md:flex"
        title={shopAddress || "—"}
      >
        <MapPin className="h-4 w-4" />
        <span className="max-w-[180px] truncate">{shopAddress || "—"}</span>
      </div>
      <div
        className="hidden items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-xs sm:gap-2 sm:px-3 sm:py-1.5 md:flex"
        title={employeeName || "—"}
      >
        <User2 className="h-4 w-4" />
        <span className="max-w-[160px] truncate">{employeeName || "—"}</span>
      </div>
      <div className="hidden items-center gap-1 sm:gap-2 md:flex">
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-white hover:bg-white/10"
          onClick={() => window.open("/dashboard", "_blank")}
          title="Về trang chủ"
        >
          <Home className="h-4 w-4" />
        </Button>
      </div>
      <Button
        size="icon"
        variant="ghost"
        className="h-8 w-8 text-white hover:bg-white/10"
        onClick={toggleFullscreen}
        title={
          isFullscreen ? "Thoát toàn màn hình (F11)" : "Toàn màn hình (F11)"
        }
      >
        {isFullscreen ? (
          <Minimize2 className="h-4 w-4" />
        ) : (
          <Maximize2 className="h-4 w-4" />
        )}
      </Button>
      <Button
        variant="outline"
        className="h-8 border-white/60 bg-transparent text-white hover:bg-white/10 text-xs sm:text-sm"
        onClick={() => setShortcutModalOpen(true)}
        title="Xem danh sách phím tắt"
      >
        <Keyboard className="mr-1 h-4 w-4 sm:mr-2" />
        <span className="hidden sm:inline">Phím tắt</span>
      </Button>

      {/* Shortcut Modal */}
      <ShortcutModal
        isOpen={shortcutModalOpen}
        onClose={() => setShortcutModalOpen(false)}
      />
    </div>
  );
}
