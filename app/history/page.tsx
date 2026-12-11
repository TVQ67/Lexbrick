import { Suspense } from "react";
import type { Metadata } from "next";
import { TrashIcon } from "@heroicons/react/24/outline";
import { clearHistoryAction } from "@/app/lib/actions";
import { getHistoryPages } from "@/app/lib/data";
import { requireUser } from "@/app/lib/session";
import { parsePage, parseQuery } from "@/app/lib/utils";
import HistoryTable from "@/app/ui/history-table";
import { Pagination } from "@/app/ui/pagination";
import { TableSkeleton } from "@/app/ui/skeletons";
import { TableSearch } from "@/app/ui/table-search";
import { ConfirmAction } from "@/components/ui/confirm-action";

export const metadata: Metadata = { title: "Lịch sử tra cứu" };

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[]; page?: string | string[] }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const query = parseQuery(params.query);
  const totalPages = await getHistoryPages(user.id, query);
  const page = Math.min(parsePage(params.page), Math.max(totalPages, 1));

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Lịch sử tra cứu</h1>
        <ConfirmAction
          action={clearHistoryAction}
          title="Xóa toàn bộ lịch sử tra cứu?"
          description="Tất cả lượt tra cứu của bạn sẽ bị xóa vĩnh viễn và không thể hoàn tác."
          confirmLabel="Xóa lịch sử"
          size="default"
        >
          <TrashIcon />
          Xóa lịch sử
        </ConfirmAction>
      </div>

      <TableSearch placeholder="Tìm trong lịch sử..." />

      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <HistoryTable uid={user.id} query={query} page={page} />
      </Suspense>

      <Pagination page={page} totalPages={totalPages} />
    </div>
  );
}
