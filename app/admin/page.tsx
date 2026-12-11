import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UsersIcon } from "@heroicons/react/24/outline"; // biểu tượng Heroicons thay cho lucide-react
import { requireAdmin } from "@/app/lib/session"; // requireAdmin nay nằm trong session.ts
import { getDashboardStats } from "@/app/lib/data";
import { AdminDashboard } from "@/app/ui/admin-dashboard";
import { DashboardSkeleton } from "@/app/ui/skeletons";
import { buttonClass } from "@/components/ui/neobrutalism";

export const metadata: Metadata = { title: "Dashboard quản trị" };
export const dynamic = "force-dynamic";

async function Stats() {
  return <AdminDashboard stats={await getDashboardStats()} />;
}

export default async function AdminPage() {
  await requireAdmin();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-foreground/70">Tổng quan hoạt động tra cứu và người dùng của Lexbrick.</p>
        </div>
        <Link href="/admin/users" className={buttonClass({ variant: "neutral" })}>
          <UsersIcon />
          Quản lý người dùng
        </Link>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <Stats />
      </Suspense>
    </div>
  );
}
