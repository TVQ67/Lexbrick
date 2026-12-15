/**
 * @summary Trang danh sách từ vựng đã lưu của người dùng.
 * @purpose Cho phép người dùng xem lại, tìm kiếm, phân trang danh sách từ đã đánh dấu lưu và xuất toàn bộ ra tệp CSV.
 * @role Next.js Page (Server Component)
 * @usedIn /saved
 * @flow Xác thực người dùng (`requireUser`) -> `await searchParams` lấy `query` và `page` -> tính tổng số trang -> render nút xuất CSV, ô tìm kiếm, danh sách `SavedList` trong `<Suspense>` và phân trang.
 */

import { Suspense } from "react";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { SavedList } from "@/components/saved/saved-list";
import { ListPagination } from "@/components/shared/list-pagination";
import { TableSearch } from "@/components/shared/table-search";
import { ListSkeleton } from "@/components/skeletons/list-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { getSavedPages } from "@/lib/data/saved";
// Tiện ích dùng chung (lib/utils.ts): parsePage, parseQuery
import { parsePage, parseQuery } from "@/lib/utils";
import { requireUser } from "@/lib/session";

// Tiêu đề SEO của trang từ đã lưu
export const metadata: Metadata = { title: "Từ đã lưu" };

// SavedPage nhận `searchParams` dạng Promise từ Next.js
export default async function SavedPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[]; page?: string | string[] }>;
}) {
  // Bắt buộc đăng nhập để xem danh sách từ đã lưu cá nhân
  const user = await requireUser();
  // Đọc từ khóa tìm kiếm và số trang từ URL
  const params = await searchParams;
  const query = parseQuery(params.query);
  // Tính tổng số trang kết quả khớp với từ khóa
  const totalPages = await getSavedPages(user.id, query);
  // Chuẩn hóa số trang hiện tại nằm trong khoảng hợp lệ [1, totalPages]
  const page = Math.min(parsePage(params.page), Math.max(totalPages, 1));

  return (
    <div className="flex flex-col gap-6">
      {/* Tiêu đề trang và nút tải xuống tệp CSV qua route /saved/export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Từ đã lưu</h1>
        {/* Dùng thẻ <a> với thuộc tính download để trình duyệt tải tệp trực tiếp từ API route */}
        <a href="/saved/export" download className={buttonVariants({ variant: "neutral" })}>
          <Download />
          Xuất CSV
        </a>
      </div>

      {/* Ô tìm kiếm lọc trong danh sách từ đã lưu */}
      <TableSearch placeholder="Tìm trong từ đã lưu..." />

      {/* Dùng key={query + page} để Suspense hiển thị lại ListSkeleton khi người dùng lọc hoặc chuyển trang */}
      <Suspense key={query + page} fallback={<ListSkeleton />}>
        <SavedList uid={user.id} query={query} page={page} />
      </Suspense>

      {/* Thanh phân trang */}
      <ListPagination page={page} totalPages={totalPages} />
    </div>
  );
}
