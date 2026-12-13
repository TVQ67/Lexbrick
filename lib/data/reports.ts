// Truy vấn về báo lỗi nghĩa
import "server-only";
import { sql } from "@/lib/db/postgres";
import type { Report } from "@/lib/definitions";
import { likePattern } from "./sql-fragments";

// số dòng mỗi trang của bảng báo lỗi
const REPORTS_PER_PAGE = 15;

// reportFilter: nếu có từ khóa thì khớp từ, người báo hoặc ghi chú
const reportFilter = (query: string) =>
  query
    ? sql`(w.headword ILIKE ${likePattern(query)} OR u.name ILIKE ${likePattern(query)} OR r.note ILIKE ${likePattern(query)})`
    : sql`TRUE`;

// getReportPages: tổng số trang của bảng báo lỗi
export async function getReportPages(query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM word_reports r
    JOIN words w ON w.id = r.word_id JOIN "user" u ON u.id = r.user_id
    WHERE ${reportFilter(query)}`;
  return Math.ceil(row.total / REPORTS_PER_PAGE);
}

// listReports: một trang báo lỗi, báo lỗi đang mở lên đầu
export async function listReports(query: string, page: number): Promise<Report[]> {
  const rows = await sql<Report[]>`
    SELECT r.id, r.word_id, w.headword, w.created_by AS word_owner, r.category, r.note, r.status, r.created_at, u.name AS reporter
    FROM word_reports r
    JOIN words w ON w.id = r.word_id JOIN "user" u ON u.id = r.user_id
    WHERE ${reportFilter(query)}
    ORDER BY (r.status = 'open') DESC, r.id DESC
    LIMIT ${REPORTS_PER_PAGE} OFFSET ${(page - 1) * REPORTS_PER_PAGE}`;
  return [...rows];
}

// listMyReports: báo lỗi của chính người dùng (hiện ở trang hồ sơ)
export async function listMyReports(uid: number) {
  return sql<{ id: number; headword: string; category: string; status: Report["status"]; created_at: Date }[]>`
    SELECT r.id, w.headword, r.category, r.status, r.created_at
    FROM word_reports r JOIN words w ON w.id = r.word_id
    WHERE r.user_id = ${uid} ORDER BY r.id DESC LIMIT 20`;
}
