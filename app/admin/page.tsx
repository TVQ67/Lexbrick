import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { DashboardSkeleton } from "@/components/skeletons/dashboard-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { getDashboardStats } from "@/lib/data/admin";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard quản trị" };

export const dynamic = "force-dynamic";

async function Stats() {
  return <AdminDashboard stats={await getDashboardStats()} />;
}

export default async function AdminPage() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-foreground/70">Tổng quan hoạt động tra cứu và người dùng của Lexbrick.</p>
        </div>
        <Link href="/admin/users" className={buttonVariants({ variant: "neutral" })}>
          <Users />
          Quản lý người dùng
        </Link>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <Stats />
      </Suspense>
    </div>
  );
}
