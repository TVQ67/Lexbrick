import { Suspense } from "react";
import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { HistoryTable } from "@/components/history/history-table";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { ListPagination } from "@/components/shared/list-pagination";
import { TableSearch } from "@/components/shared/table-search";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { clearHistoryAction } from "@/lib/actions/history";
import { getHistoryPages } from "@/lib/data/history";

import { parsePage, parseQuery } from "@/lib/utils";
import { requireUser } from "@/lib/session";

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
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Lịch sử tra cứu</h1>

        <ConfirmAction
          action={clearHistoryAction}
          variant="destructive"
          title="Xóa toàn bộ lịch sử tra cứu?"
          description="Tất cả lượt tra cứu của bạn sẽ bị xóa vĩnh viễn và không thể hoàn tác."
          confirmLabel="Xóa lịch sử"
          size="default"
        >
          <Trash2 />
          Xóa lịch sử
        </ConfirmAction>
      </div>

      <TableSearch placeholder="Tìm trong lịch sử..." />

      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <HistoryTable uid={user.id} query={query} page={page} />
      </Suspense>

      <ListPagination page={page} totalPages={totalPages} />
    </div>
  );
}
