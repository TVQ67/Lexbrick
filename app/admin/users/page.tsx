import { Suspense } from "react";
import type { Metadata } from "next";
import { UsersTable } from "@/components/admin/users-table";
import { ListPagination } from "@/components/shared/list-pagination";
import { TableSearch } from "@/components/shared/table-search";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { getUserPages } from "@/lib/data/users";
import { parsePage } from "@/lib/pagination";
import { requireAdmin } from "@/lib/session";
import { parseQuery } from "@/lib/url";

export const metadata: Metadata = { title: "Quản lý người dùng" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[]; page?: string | string[] }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const query = parseQuery(params.query);
  const totalPages = await getUserPages(query);
  const page = Math.min(parsePage(params.page), Math.max(totalPages, 1));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Quản lý người dùng</h1>
      <TableSearch placeholder="Tìm theo tên hoặc email..." />
      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <UsersTable query={query} page={page} adminId={admin.id} />
      </Suspense>
      <ListPagination page={page} totalPages={totalPages} />
    </div>
  );
}
