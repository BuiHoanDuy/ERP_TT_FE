/* eslint-disable @typescript-eslint/ban-types */
// lib/utils.ts
import { type Function, type BadgeVariant } from "@/types/function";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(
  bytes: number,
  opts: {
    decimals?: number;
    sizeType?: "accurate" | "normal";
  } = {}
) {
  const { decimals = 0, sizeType = "normal" } = opts;

  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const accurateSizes = ["Bytes", "KiB", "MiB", "GiB", "TiB"];
  if (bytes === 0) return "0 Byte";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(decimals)} ${
    sizeType === "accurate"
      ? (accurateSizes[i] ?? "Bytest")
      : (sizes[i] ?? "Bytes")
  }`;
}

export const statusLabels: Record<Function["status"], string> = {
  ACT: "Hoạt động",
  INA: "Ngừng hoạt động",
  PND: "Đang chờ",
  DEL: "Đã xóa",
  BAN: "Bị cấm",
};

export const statusVariants: Record<Function["status"], BadgeVariant> = {
  ACT: "default",
  INA: "secondary",
  PND: "outline",
  DEL: "destructive",
  BAN: "destructive",
};

export const formatDate = (
  dateInput: string | Date | undefined,
  format?: string
): string => {
  try {
    if (!dateInput) return "-"; // hoặc trả về giá trị mặc định

    const date = new Date(dateInput);
    if (!isNaN(date.getTime())) {
      if (format === "DD/MM/YYYY HH:mm") {
        return date.toLocaleString("vi-VN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
      }
      return date.toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    }

    return String(dateInput); // fallback nếu không parse được
  } catch (error) {
    console.error("Error formatting date:", error);
    return String(dateInput ?? "-");
  }
};

export const formatCurrency = (amount: number | null | undefined): string => {
  if (amount == null || isNaN(amount)) {
    return "-";
  }
  return amount.toLocaleString("vi-VN");
};

// Helper functions for cookie management
export function setCookie(name: string, value: string, days = 7) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
}

export function getCookie(name: string): string | null {
  if (typeof window === "undefined" || typeof document === "undefined")
    return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

export function detectDeviceType(
  userAgent: string
): "Mobile" | "Tablet" | "PC" | "Unknown" {
  const ua = userAgent.toLowerCase();

  if (ua.includes("android")) {
    return ua.includes("mobile") ? "Mobile" : "Tablet";
  }
  if (ua.includes("iphone")) return "Mobile";
  if (ua.includes("ipad")) return "Tablet";
  if (ua.includes("macintosh")) return "PC";
  if (ua.includes("windows") || ua.includes("linux")) return "PC";

  return "Unknown";
}

export function detectAppName(userAgent: string) {
  const ua = userAgent.toLowerCase();

  if (ua.includes("chrome") && !ua.includes("edg")) return "Chrome";
  if (ua.includes("firefox")) return "Firefox";
  if (ua.includes("safari") && !ua.includes("chrome")) return "Safari";
  if (ua.includes("edg")) return "Edge";
  if (ua.includes("opera") || ua.includes("opr")) return "Opera";

  return "Unknown";
}
