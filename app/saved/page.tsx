import { Suspense } from "react";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { SavedList } from "@/components/saved/saved-list";
import { ListPagination } from "@/components/shared/list-pagination";
import { TableSearch } from "@/components/shared/table-search";
import { ListSkeleton } from "@/components/skeletons/list-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { getSavedPages } from "@/lib/data/saved";
import { parsePage } from "@/lib/pagination";
import { requireUser } from "@/lib/session";
import { parseQuery } from "@/lib/url";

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
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Từ đã lưu</h1>
        <a href="/saved/export" download className={buttonVariants({ variant: "neutral" })}>
          <Download />
          Xuất CSV
        </a>
      </div>

      <TableSearch placeholder="Tìm trong từ đã lưu..." />

      <Suspense key={query + page} fallback={<ListSkeleton />}>
        <SavedList uid={user.id} query={query} page={page} />
      </Suspense>

      <ListPagination page={page} totalPages={totalPages} />
    </div>
  );
}
