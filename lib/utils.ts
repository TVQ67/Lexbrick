import { clsx, type ClassValue } from "clsx";

import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const timeZone = "Asia/Ho_Chi_Minh";

export const formatNumber = new Intl.NumberFormat("vi-VN");

export const formatDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeZone });

export const formatLongDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeZone });

export const formatDateTime = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone });

const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

export function vietnamToday() {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return {
    day: now.getUTCDate(),
    month: now.getUTCMonth() + 1,
    year: now.getUTCFullYear(),
    weekday: WEEKDAYS[now.getUTCDay()],
  };
}

export function cleanKeyword(q: unknown): string {
  return String(q ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9 '-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100)
    .trim();
}

export const hasVietnamese = (text: string) => /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);

const firstParam = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export function parseQuery(value: string | string[] | undefined): string {
  return (firstParam(value) ?? "").trim().slice(0, 100);
}

export function safeRedirectPath(value: unknown): string {
  const path = typeof value === "string" ? value : "";
  if (!path.startsWith("/")) return "/";
  if (path.startsWith("//") || path.startsWith("/\\")) return "/";
  return path;
}

export function parsePage(value: string | string[] | undefined): number {
  const page = Number(firstParam(value));

  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function generatePagination(currentPage: number, totalPages: number): (number | string)[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  if (currentPage <= 3) return [1, 2, 3, "...", totalPages - 1, totalPages];

  if (currentPage >= totalPages - 2) return [1, 2, "...", totalPages - 2, totalPages - 1, totalPages];

  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
}
