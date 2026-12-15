/**
 * @summary Truy vấn danh sách tài khoản người dùng (cho trang quản trị) và thống kê số liệu cá nhân (cho trang hồ sơ).
 * @purpose Hỗ trợ admin tìm kiếm, phân trang danh sách thành viên và hiển thị số từ đã lưu, số lượt tra cứu trên trang Hồ sơ (/profile).
 * @role Server Data Query
 * @usedIn app/admin/users/page.tsx, components/admin/users-table.tsx, app/profile/page.tsx
 * @flow (1) getUserPages & listUsers: Lọc theo tên hoặc email (ILIKE) -> Đếm tổng trang hoặc lấy 10 tài khoản/trang. (2) getProfileStats: Chạy song song 2 truy vấn đếm số từ đã lưu và số lượt tra của user.
 */

// "server-only": Chỉ chạy trên máy chủ.
import "server-only";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { sql } from "@/lib/db/postgres";
// User: Kiểu dữ liệu thông tin tài khoản người dùng.
import type { User } from "@/lib/definitions";
// likePattern: Tạo mẫu tìm kiếm ILIKE an toàn.
import { likePattern } from "./sql-fragments";

// Số lượng tài khoản hiển thị trên mỗi trang ở bảng quản lý người dùng.
const USERS_PER_PAGE = 10;

// userFilter: Nếu có từ khóa thì lọc theo tên hiển thị hoặc email (không phân biệt hoa thường); ngược lại lấy tất cả (TRUE).
const userFilter = (query: string) =>
  query ? sql`(u.name ILIKE ${likePattern(query)} OR u.email ILIKE ${likePattern(query)})` : sql`TRUE`;

// getUserPages: Tính tổng số trang của bảng người dùng.
export async function getUserPages(query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM "user" u WHERE ${userFilter(query)}`;
  return Math.ceil(row.total / USERS_PER_PAGE);
}

// listUsers: Lấy danh sách người dùng của một trang, tài khoản mới tạo xếp lên đầu.
export async function listUsers(query: string, page: number): Promise<User[]> {
  const rows = await sql<User[]>`
    SELECT u.id, u.name, u.email, u."createdAt", COALESCE(u.role, 'user') AS role
    FROM "user" u WHERE ${userFilter(query)}
    ORDER BY u.id DESC LIMIT ${USERS_PER_PAGE} OFFSET ${(page - 1) * USERS_PER_PAGE}`;
  return [...rows];
}

// getProfileStats: Đếm nhanh số từ đã lưu và tổng số lượt tra cứu của một người dùng để hiện ở trang /profile.
export async function getProfileStats(uid: number) {
  // Chạy 2 câu đếm song song bằng Promise.all cho nhanh.
  const [[saved], [searches]] = await Promise.all([
    sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM saved_words WHERE user_id = ${uid}`,
    sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM search_history WHERE user_id = ${uid}`,
  ]);
  return { saved: saved.c, searches: searches.c };
}
