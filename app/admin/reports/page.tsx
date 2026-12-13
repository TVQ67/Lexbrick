import { Suspense } from "react";
import type { Metadata } from "next";
import { ReportsTable } from "@/components/admin/reports-table";
import { ListPagination } from "@/components/shared/list-pagination";
import { TableSearch } from "@/components/shared/table-search";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { getReportPages } from "@/lib/data/reports";
import { parsePage } from "@/lib/pagination";
import { requireAdmin } from "@/lib/session";
import { parseQuery } from "@/lib/url";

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
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Báo lỗi nghĩa</h1>
      <TableSearch placeholder="Tìm theo từ, người báo hoặc ghi chú..." />
      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <ReportsTable query={query} page={page} adminId={admin.id} />
      </Suspense>
      <ListPagination page={page} totalPages={totalPages} />
    </div>
  );
}
