import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import { getSavedPages } from "@/app/lib/data";
import { requireUser } from "@/app/lib/session";
import { parsePage, parseQuery } from "@/app/lib/utils";
import { Pagination } from "@/app/ui/pagination";
import SavedList from "@/app/ui/saved-list";
import { ListSkeleton } from "@/app/ui/skeletons";
import { TableSearch } from "@/app/ui/table-search";
import { buttonClass } from "@/components/ui/neobrutalism";

export const metadata: Metadata = { title: "Từ đã lưu" };

export default async function SavedPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[]; page?: string | string[] }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const query = parseQuery(params.query);
  const totalPages = await getSavedPages(user.id, query);
  const page = Math.min(parsePage(params.page), Math.max(totalPages, 1));

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Từ đã lưu</h1>
        <a href="/saved/export" download className={buttonClass({ variant: "neutral" })}>
          <ArrowDownTrayIcon />
          Xuất CSV
        </a>
      </div>

      <TableSearch placeholder="Tìm trong từ đã lưu..." />

      <Suspense key={query + page} fallback={<ListSkeleton />}>
        <SavedList uid={user.id} query={query} page={page} />
      </Suspense>

      <Pagination page={page} totalPages={totalPages} />
    </div>
  );
}
