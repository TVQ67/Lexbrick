import { Suspense } from "react";
import type { Metadata } from "next";
import { getReportPages } from "@/app/lib/data";
import { requireAdmin } from "@/app/lib/session";
import { parsePage, parseQuery } from "@/app/lib/utils";
import { Pagination } from "@/app/ui/pagination";
import ReportsTable from "@/app/ui/reports-table";
import { TableSkeleton } from "@/app/ui/skeletons";
import { TableSearch } from "@/app/ui/table-search";

export const metadata: Metadata = { title: "Báo lỗi nghĩa" };

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[]; page?: string | string[] }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const query = parseQuery(params.query);
  const totalPages = await getReportPages(query);
  const page = Math.min(parsePage(params.page), Math.max(totalPages, 1));

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Báo lỗi nghĩa</h1>
      <TableSearch placeholder="Tìm theo từ, người báo hoặc ghi chú..." />
      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <ReportsTable query={query} page={page} adminId={admin.id} />
      </Suspense>
      <Pagination page={page} totalPages={totalPages} />
    </div>
  );
}
