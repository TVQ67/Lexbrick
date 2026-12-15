/**
 * @summary Truy vấn danh sách báo lỗi nghĩa từ cho trang quản trị (/admin/reports) và danh sách báo lỗi cá nhân (/profile).
 * @purpose Giúp admin xem, tìm kiếm và phân trang toàn bộ báo lỗi từ cộng đồng, đồng thời giúp người dùng theo dõi trạng thái các báo lỗi mình đã gửi.
 * @role Server Data Query
 * @usedIn app/admin/reports/page.tsx, components/admin/reports-table.tsx, app/profile/page.tsx
 * @flow (1) getReportPages & listReports: JOIN word_reports với words và "user" -> Lọc theo từ khóa -> Sắp xếp báo lỗi đang mở ('open') lên đầu -> Phân trang 15 dòng/trang. (2) listMyReports: Lấy tối đa 20 báo lỗi gần nhất của một user.
 */

// "server-only": Chỉ chạy trên máy chủ.
import "server-only";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { sql } from "@/lib/db/postgres";
// Report: Kiểu dữ liệu một dòng báo lỗi.
import type { Report } from "@/lib/definitions";
// likePattern: Tạo mẫu tìm kiếm ILIKE an toàn.
import { likePattern } from "./sql-fragments";

// Số dòng hiển thị trên mỗi trang của bảng báo lỗi trong trang quản trị.
const REPORTS_PER_PAGE = 15;

// reportFilter: Điều kiện lọc báo lỗi: nếu có từ khóa thì tìm trong tên từ (headword), tên người báo (name), hoặc ghi chú (note).
const reportFilter = (query: string) =>
  query
    ? sql`(w.headword ILIKE ${likePattern(query)} OR u.name ILIKE ${likePattern(query)} OR r.note ILIKE ${likePattern(query)})`
    : sql`TRUE`;

// getReportPages: Tính tổng số trang báo lỗi phục vụ thanh phân trang.
export async function getReportPages(query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM word_reports r
    JOIN words w ON w.id = r.word_id JOIN "user" u ON u.id = r.user_id
    WHERE ${reportFilter(query)}`;
  return Math.ceil(row.total / REPORTS_PER_PAGE);
}

// listReports: Lấy một trang danh sách báo lỗi cho admin; ưu tiên báo lỗi có status = 'open' lên đầu, sau đó mới nhất lên trước.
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

// listMyReports: Lấy tối đa 20 báo lỗi gần nhất của chính người dùng hiện tại để hiển thị ở trang hồ sơ (/profile).
export async function listMyReports(uid: number) {
  return sql<{ id: number; headword: string; category: string; status: Report["status"]; created_at: Date }[]>`
    SELECT r.id, w.headword, r.category, r.status, r.created_at
    FROM word_reports r JOIN words w ON w.id = r.word_id
    WHERE r.user_id = ${uid} ORDER BY r.id DESC LIMIT 20`;
}
