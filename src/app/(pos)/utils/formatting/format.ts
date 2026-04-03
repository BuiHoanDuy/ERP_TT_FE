import { format as formatFn, parse as parseFn, isValid } from "date-fns";
import { vi } from "date-fns/locale";

export function formatCurrency(
  amount: number,
  currency: string = "VND"
): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(number: number): string {
  return new Intl.NumberFormat("vi-VN").format(number);
}

export function formatPercentage(value: number): string {
  return `${value}%`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN").format(date);
}

export function parseBackendDateTimeLocal(input?: string | null): Date | null {
  if (!input) return null;
  const s = String(input).trim();

  const hasT = s.includes("T");
  const hasTZ = /[Zz]$/.test(s) || /[+-]\d{2}:?\d{2}$/.test(s);
  if (hasT && hasTZ) {
    const d = new Date(s);
    return isValid(d) ? d : null;
  }

  if (hasT) {
    const d = new Date(s);
    return isValid(d) ? d : null;
  }

  const d1 = parseFn(s, "yyyy-MM-dd HH:mm:ss.SSS", new Date());
  if (isValid(d1)) return d1;
  const d2 = parseFn(s, "yyyy-MM-dd HH:mm:ss", new Date());
  return isValid(d2) ? d2 : null;
}

export function formatViTime(date: Date | null): string {
  if (!date) return "Chưa xác định";
  return formatFn(date, "HH:mm:ss", { locale: vi });
}

export function formatViDate(date: Date | null): string {
  if (!date) return "Chưa xác định";
  return formatFn(date, "d/M/yyyy", { locale: vi });
}
