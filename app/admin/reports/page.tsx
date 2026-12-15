/**
 * @summary Trang quản lý danh sách báo lỗi nghĩa từ vựng dành cho quản trị viên.
 * @purpose Cho phép admin tìm kiếm, phân trang và xử lý các phản hồi sai sót nghĩa do người dùng gửi lên.
 * @role Next.js Page (Server Component)
 * @usedIn /admin/reports
 * @flow Kiểm tra quyền admin -> đọc `searchParams` (từ khóa & số trang) -> tính tổng số trang -> chuẩn hóa trang hiện tại -> render thanh tìm kiếm, bảng báo lỗi trong `<Suspense>` và phân trang.
 */

import { Suspense } from "react";
import type { Metadata } from "next";
import { ReportsTable } from "@/components/admin/reports-table";
import { ListPagination } from "@/components/shared/list-pagination";
import { TableSearch } from "@/components/shared/table-search";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { getReportPages } from "@/lib/data/reports";
// Tiện ích dùng chung (lib/utils.ts): parsePage, parseQuery
import { parsePage, parseQuery } from "@/lib/utils";
import { requireAdmin } from "@/lib/session";

// Tiêu đề trang quản lý báo lỗi
export const metadata: Metadata = { title: "Báo lỗi nghĩa" };

// AdminReportsPage nhận `searchParams` dạng Promise (quy chuẩn bắt buộc từ Next.js 15/16)
export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[]; page?: string | string[] }>;
}) {
  // Đảm bảo chỉ quản trị viên mới truy cập được trang này và lấy thông tin admin (admin.id)
  const admin = await requireAdmin();
  // Bắt buộc await searchParams trước khi đọc các tham số trên URL (?query=...&page=...)
  const params = await searchParams;
  // Chuẩn hóa chuỗi tìm kiếm từ URL
  const query = parseQuery(params.query);
  // Truy vấn tổng số trang kết quả khớp với từ khóa tìm kiếm
  const totalPages = await getReportPages(query);
  // Giới hạn số trang hiện tại nằm trong khoảng [1, totalPages] để tránh lỗi khi URL truyền page quá lớn
  const page = Math.min(parsePage(params.page), Math.max(totalPages, 1));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Báo lỗi nghĩa</h1>
      {/* Ô tìm kiếm đồng bộ trực tiếp với URL query parameter */}
      <TableSearch placeholder="Tìm theo từ, người báo hoặc ghi chú..." />
      {/* Dùng key={query + page} để Suspense kích hoạt lại trạng thái loading mỗi khi người dùng tìm kiếm hoặc đổi trang */}
      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <ReportsTable query={query} page={page} adminId={admin.id} />
      </Suspense>
      {/* Thanh chuyển trang ở cuối danh sách */}
      <ListPagination page={page} totalPages={totalPages} />
    </div>
  );
}
