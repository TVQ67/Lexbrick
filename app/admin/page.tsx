import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { DashboardSkeleton } from "@/components/skeletons/dashboard-skeleton";
import { getDashboardStats } from "@/lib/data/admin";
import { requireAdmin } from "@/lib/session";
import { vietnamToday } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard quản trị" };

export const dynamic = "force-dynamic";

type DateRange = {
  startDate: string;
  endDate: string;
  dateError: string | null;
};

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function getDefaultDateRange(): Pick<DateRange, "startDate" | "endDate"> {
  const today = vietnamToday();
  const endDate = `${today.year}-${String(today.month).padStart(2, "0")}-${String(today.day).padStart(2, "0")}`;
  const startDate = new Date(Date.UTC(today.year, today.month - 1, today.day - 6)).toISOString().slice(0, 10);

  return { startDate, endDate };
}

function resolveDateRange(params: {
  startDate?: string | string[];
  endDate?: string | string[];
}): DateRange {
  const defaultRange = getDefaultDateRange();
  const { startDate, endDate } = params;

  if (startDate === undefined && endDate === undefined) {
    return { ...defaultRange, dateError: null };
  }

  if (
    typeof startDate !== "string" ||
    typeof endDate !== "string" ||
    !isValidDate(startDate) ||
    !isValidDate(endDate) ||
    startDate > endDate
  ) {
    return {
      ...defaultRange,
      dateError: "Khoảng ngày không hợp lệ. Hãy chọn hai ngày hợp lệ, trong đó ngày bắt đầu không sau ngày kết thúc.",
    };
  }

  return { startDate, endDate, dateError: null };
}

async function Stats({ startDate, endDate, dateError }: DateRange) {
  const stats = await getDashboardStats(startDate, endDate);
  return <AdminDashboard stats={stats} startDate={startDate} endDate={endDate} dateError={dateError} />;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ startDate?: string | string[]; endDate?: string | string[] }>;
}) {
  await requireAdmin();
  const dateRange = resolveDateRange(await searchParams);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl sm:text-4xl">Dashboard</h1>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <Stats {...dateRange} />
      </Suspense>
    </div>
  );
}
