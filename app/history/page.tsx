/**
 * @summary Trang hiển thị lịch sử tra cứu từ vựng của người dùng đã đăng nhập.
 * @purpose Cho phép người dùng xem lại các từ đã tra, tìm kiếm trong lịch sử, phân trang hoặc xóa toàn bộ lịch sử tra cứu.
 * @role Next.js Page (Server Component)
 * @usedIn /history
 * @flow Xác thực người dùng (`requireUser`) -> `await searchParams` lấy `query` và `page` -> tính tổng số trang -> render nút xóa lịch sử, ô tìm kiếm, bảng lịch sử trong `<Suspense>` và phân trang.
 */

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
// Tiện ích dùng chung (lib/utils.ts): parsePage, parseQuery
import { parsePage, parseQuery } from "@/lib/utils";
import { requireUser } from "@/lib/session";

// Tiêu đề SEO của trang lịch sử
export const metadata: Metadata = { title: "Lịch sử tra cứu" };

// HistoryPage nhận `searchParams` dạng Promise từ Next.js
export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[]; page?: string | string[] }>;
}) {
  // Bắt buộc đăng nhập; nếu chưa đăng nhập sẽ tự động chuyển hướng sang /login
  const user = await requireUser();
  // Chờ giải quyết searchParams để lấy từ khóa tìm kiếm và số trang
  const params = await searchParams;
  const query = parseQuery(params.query);
  // Tính tổng số trang lịch sử của riêng người dùng này theo từ khóa lọc
  const totalPages = await getHistoryPages(user.id, query);
  // Chuẩn hóa số trang hiện tại để không vượt quá giới hạn [1, totalPages]
  const page = Math.min(parsePage(params.page), Math.max(totalPages, 1));

  return (
    <div className="flex flex-col gap-6">
      {/* Tiêu đề trang kèm nút xóa toàn bộ lịch sử có hộp thoại xác nhận */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Lịch sử tra cứu</h1>
        {/* ConfirmAction bọc Server Action `clearHistoryAction` để hỏi xác nhận trước khi xóa vĩnh viễn */}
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

      {/* Thanh tìm kiếm lọc theo từ vựng trong lịch sử */}
      <TableSearch placeholder="Tìm trong lịch sử..." />

      {/* Bọc HistoryTable trong Suspense với key={query + page} để hiện TableSkeleton mỗi khi lọc hoặc đổi trang */}
      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <HistoryTable uid={user.id} query={query} page={page} />
      </Suspense>

      {/* Thanh phân trang */}
      <ListPagination page={page} totalPages={totalPages} />
    </div>
  );
}
