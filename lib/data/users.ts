// Truy vấn về tài khoản người dùng
import "server-only";
import { sql } from "@/lib/db/postgres";
import type { User } from "@/lib/definitions";
import { likePattern } from "./sql-fragments";

// số dòng mỗi trang của bảng người dùng
const USERS_PER_PAGE = 10;

// userFilter: nếu có từ khóa thì khớp tên hoặc email
const userFilter = (query: string) =>
  query ? sql`(u.name ILIKE ${likePattern(query)} OR u.email ILIKE ${likePattern(query)})` : sql`TRUE`;

// getUserPages: tổng số trang của bảng người dùng
export async function getUserPages(query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM "user" u WHERE ${userFilter(query)}`;
  return Math.ceil(row.total / USERS_PER_PAGE);
}

// listUsers: một trang người dùng, mới nhất lên đầu
export async function listUsers(query: string, page: number): Promise<User[]> {
  const rows = await sql<User[]>`
    SELECT u.id, u.name, u.email, u."createdAt", COALESCE(u.role, 'user') AS role
    FROM "user" u WHERE ${userFilter(query)}
    ORDER BY u.id DESC LIMIT ${USERS_PER_PAGE} OFFSET ${(page - 1) * USERS_PER_PAGE}`;
  return [...rows];
}

// getProfileStats: số từ đã lưu và số lượt tra của người dùng (hiện ở trang hồ sơ)
export async function getProfileStats(uid: number) {
  const [[saved], [searches]] = await Promise.all([
    sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM saved_words WHERE user_id = ${uid}`,
    sql<{ c: number }[]>`SELECT COUNT(*)::int AS c FROM search_history WHERE user_id = ${uid}`,
  ]);
  return { saved: saved.c, searches: searches.c };
}
