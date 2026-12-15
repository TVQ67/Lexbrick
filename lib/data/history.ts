/**
 * @summary Truy vấn phân trang lịch sử tra cứu từ vựng và ghi nhận lượt tra cứu mới vào cơ sở dữ liệu.
 * @purpose Phục vụ trang Lịch sử (/history) có tìm kiếm, phân trang và ghi log mỗi khi người dùng tra từ từ ô tìm kiếm.
 * @role Server Data Query
 * @usedIn app/history/page.tsx, components/history/history-table.tsx, app/word/[headword]/page.tsx
 * @flow (1) getHistoryPages & listHistory: Lọc theo user_id và từ khóa tìm kiếm (ILIKE) -> Đếm tổng trang hoặc lấy 20 dòng của trang hiện tại. (2) logSearch: INSERT một dòng vào search_history.
 */

// "server-only": Đảm bảo file chỉ chạy trên máy chủ.
import "server-only";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { sql } from "@/lib/db/postgres";
// HistoryItem: Kiểu dữ liệu một dòng lịch sử tra cứu.
import type { HistoryItem } from "@/lib/definitions";
// likePattern: Hàm bọc từ khóa thành mẫu "%từ_khóa%" và escape các ký tự đặc biệt của SQL LIKE.
import { likePattern } from "./sql-fragments";

// Số lượng dòng hiển thị trên mỗi trang của bảng lịch sử tra cứu.
const HISTORY_PER_PAGE = 20;

// historyFilter: Tạo đoạn điều kiện SQL WHERE tái sử dụng cho cả đếm trang và lấy danh sách.
// Luôn lọc theo đúng user_id; nếu có từ khóa query thì lọc thêm keyword khớp không phân biệt hoa thường (ILIKE).
const historyFilter = (uid: number, query: string) =>
  query ? sql`user_id = ${uid} AND keyword ILIKE ${likePattern(query)}` : sql`user_id = ${uid}`;

// getHistoryPages: Tính tổng số trang của bảng lịch sử tra cứu (trả về 0 nếu chưa có dòng nào).
export async function getHistoryPages(uid: number, query: string): Promise<number> {
  // Ép kiểu COUNT(*)::int để nhận về số nguyên thay vì chuỗi bigint.
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM search_history WHERE ${historyFilter(uid, query)}`;
  return Math.ceil(row.total / HISTORY_PER_PAGE);
}

// listHistory: Lấy danh sách lịch sử tra cứu của một trang cụ thể (page bắt đầu từ 1), lượt mới nhất xếp lên đầu.
export async function listHistory(uid: number, query: string, page: number): Promise<HistoryItem[]> {
  const rows = await sql<HistoryItem[]>`
    SELECT id, keyword, word_id, searched_at FROM search_history
    WHERE ${historyFilter(uid, query)}
    ORDER BY id DESC
    LIMIT ${HISTORY_PER_PAGE} OFFSET ${(page - 1) * HISTORY_PER_PAGE}`;
  return [...rows];
}

// logSearch: Ghi nhận một lượt tra từ vào bảng search_history.
// Lưu ý nghiệp vụ: Chỉ được gọi trong thân trang WordPage khi có ?from=search, tuyệt đối không gọi trong generateMetadata để tránh ghi trùng 2 lần.
export async function logSearch(userId: number | null, keyword: string, wordId: number | null): Promise<void> {
  await sql`INSERT INTO search_history (user_id, keyword, word_id) VALUES (${userId}, ${keyword}, ${wordId})`;
}
