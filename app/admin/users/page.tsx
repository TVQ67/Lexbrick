import { Suspense } from "react";
import type { Metadata } from "next";
import { getUserPages } from "@/app/lib/data";
import { requireAdmin } from "@/app/lib/session";
import { parsePage, parseQuery } from "@/app/lib/utils";
import { Pagination } from "@/app/ui/pagination";
import { TableSkeleton } from "@/app/ui/skeletons";
import { TableSearch } from "@/app/ui/table-search";
import UsersTable from "@/app/ui/users-table";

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
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Quản lý người dùng</h1>
      <TableSearch placeholder="Tìm theo tên hoặc email..." />
      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <UsersTable query={query} page={page} adminId={admin.id} />
      </Suspense>
      <Pagination page={page} totalPages={totalPages} />
    </div>
  );
}
