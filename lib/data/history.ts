// Truy vấn về lịch sử tra cứu
import "server-only";
import { sql } from "@/lib/db/postgres";
import type { HistoryItem } from "@/lib/definitions";
import { likePattern } from "./sql-fragments";

// số dòng mỗi trang của lịch sử tra cứu
const HISTORY_PER_PAGE = 20;

// historyFilter: điều kiện WHERE của lịch sử: đúng người dùng và (nếu có từ khóa) khớp từ đã tra
const historyFilter = (uid: number, query: string) =>
  query ? sql`user_id = ${uid} AND keyword ILIKE ${likePattern(query)}` : sql`user_id = ${uid}`;

// getHistoryPages: tổng số trang của lịch sử (0 nếu không có dòng nào)
export async function getHistoryPages(uid: number, query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM search_history WHERE ${historyFilter(uid, query)}`;
  return Math.ceil(row.total / HISTORY_PER_PAGE);
}

// listHistory: lịch sử tra từ của một trang, lượt mới nhất lên đầu
export async function listHistory(uid: number, query: string, page: number): Promise<HistoryItem[]> {
  const rows = await sql<HistoryItem[]>`
    SELECT id, keyword, word_id, searched_at FROM search_history
    WHERE ${historyFilter(uid, query)}
    ORDER BY id DESC
    LIMIT ${HISTORY_PER_PAGE} OFFSET ${(page - 1) * HISTORY_PER_PAGE}`;
  return [...rows];
}

// logSearch: ghi một lượt tra từ vào lịch sử (chỉ gọi trong thân WordPage, không gọi trong generateMetadata)
export async function logSearch(userId: number | null, keyword: string, wordId: number | null): Promise<void> {
  await sql`INSERT INTO search_history (user_id, keyword, word_id) VALUES (${userId}, ${keyword}, ${wordId})`;
}
