/**
 * @summary Trang quản lý danh sách người dùng dành cho quản trị viên.
 * @purpose Cho phép admin tìm kiếm theo tên/email, phân trang và quản lý quyền hoặc trạng thái tài khoản người dùng.
 * @role Next.js Page (Server Component)
 * @usedIn /admin/users
 * @flow Kiểm tra quyền admin -> `await searchParams` để lấy `query` và `page` -> tính tổng số trang -> render ô tìm kiếm, bảng người dùng trong `<Suspense>` và phân trang.
 */

import { Suspense } from "react";
import type { Metadata } from "next";
import { UsersTable } from "@/components/admin/users-table";
import { ListPagination } from "@/components/shared/list-pagination";
import { TableSearch } from "@/components/shared/table-search";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { getUserPages } from "@/lib/data/users";
// Tiện ích dùng chung (lib/utils.ts): parsePage, parseQuery
import { parsePage, parseQuery } from "@/lib/utils";
import { requireAdmin } from "@/lib/session";

// Tiêu đề trang quản lý người dùng
export const metadata: Metadata = { title: "Quản lý người dùng" };

// AdminUsersPage nhận `searchParams` bất đồng bộ từ Next.js App Router
export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[]; page?: string | string[] }>;
}) {
  // Xác thực quyền admin; lấy `admin.id` để tránh admin tự khóa/xóa chính mình trong bảng
  const admin = await requireAdmin();
  // Đọc tham số tìm kiếm và phân trang từ URL
  const params = await searchParams;
  const query = parseQuery(params.query);
  // Tính tổng số trang dựa trên từ khóa lọc người dùng
  const totalPages = await getUserPages(query);
  // Đảm bảo chỉ số trang hợp lệ, không vượt quá tổng số trang thực tế
  const page = Math.min(parsePage(params.page), Math.max(totalPages, 1));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Quản lý người dùng</h1>
      {/* Ô tìm kiếm người dùng theo tên hoặc email */}
      <TableSearch placeholder="Tìm theo tên hoặc email..." />
      {/* key={query + page} giúp hiển thị lại TableSkeleton mỗi khi điều kiện lọc hoặc trang thay đổi */}
      <Suspense key={query + page} fallback={<TableSkeleton />}>
        <UsersTable query={query} page={page} adminId={admin.id} />
      </Suspense>
      {/* Điều hướng phân trang */}
      <ListPagination page={page} totalPages={totalPages} />
    </div>
  );
}
