/**
 * @summary Truy vấn danh sách từ vựng đã lưu của người dùng (phân trang, tìm kiếm, xuất CSV và kiểm tra trạng thái đã lưu).
 * @purpose Cung cấp dữ liệu cho trang Từ đã lưu (/saved), tính năng xuất file CSV (/saved/export) và nút Lưu trên trang chi tiết từ.
 * @role Server Data Query
 * @usedIn app/saved/page.tsx, components/saved/saved-list.tsx, app/saved/export/route.ts, app/word/[headword]/page.tsx
 * @flow (1) getSavedPages & listSaved: Lọc theo user_id và từ khóa (khớp headword hoặc nghĩa ngắn) -> Phân trang 12 từ/trang. (2) listSavedForExport: Gom phiên âm, từ loại, nghĩa, ví dụ của toàn bộ từ đã lưu để xuất CSV. (3) isSaved: Kiểm tra 1 từ đã được user lưu chưa.
 */

// "server-only": Chỉ chạy trên máy chủ.
import "server-only";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { sql } from "@/lib/db/postgres";
// WordListItem: Kiểu dữ liệu một thẻ từ vựng trong danh sách.
import type { WordListItem } from "@/lib/definitions";
// likePattern, listColumns: Các đoạn SQL dùng chung cho tìm kiếm LIKE và chọn cột hiển thị danh sách.
import { likePattern, listColumns } from "./sql-fragments";

// Số lượng từ hiển thị trên mỗi trang của danh sách Đã lưu.
const SAVED_PER_PAGE = 12;

// savedFilter: Điều kiện lọc từ đã lưu: thuộc về đúng user_id, và nếu có từ khóa thì khớp từ tiếng Anh hoặc ít nhất một nghĩa tiếng Việt.
const savedFilter = (uid: number, query: string) =>
  query
    ? sql`s.user_id = ${uid} AND (
        w.headword ILIKE ${likePattern(query)}
        OR EXISTS (SELECT 1 FROM translations t WHERE t.word_id = w.id AND t.translation ILIKE ${likePattern(query)})
      )`
    : sql`s.user_id = ${uid}`;

// getSavedPages: Tính tổng số trang của danh sách từ đã lưu (trả về 0 nếu người dùng chưa lưu từ nào).
export async function getSavedPages(uid: number, query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE ${savedFilter(uid, query)}`;
  return Math.ceil(row.total / SAVED_PER_PAGE);
}

// listSaved: Lấy danh sách các từ đã lưu cho một trang (page bắt đầu từ 1), từ mới lưu gần nhất xếp lên đầu.
export async function listSaved(uid: number, query: string, page: number): Promise<WordListItem[]> {
  const rows = await sql<WordListItem[]>`
    SELECT ${listColumns()}
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE ${savedFilter(uid, query)}
    ORDER BY s.saved_at DESC, w.id DESC
    LIMIT ${SAVED_PER_PAGE} OFFSET ${(page - 1) * SAVED_PER_PAGE}`;
  return [...rows];
}

// listSavedForExport: Lấy toàn bộ từ đã lưu (không phân trang) kèm phiên âm, loại từ, nghĩa và 1 câu ví dụ để xuất ra file CSV.
export async function listSavedForExport(uid: number) {
  return sql<{ headword: string; ipa: string | null; pos: string | null; meaning: string | null; example: string | null }[]>`
    SELECT
      w.headword,
      -- Gom tất cả phiên âm IPA không trùng lặp thành một chuỗi ngăn cách bằng dấu phẩy.
      (SELECT string_agg(x.ipa, ', ' ORDER BY x.first_id)
         FROM (SELECT p.ipa, MIN(p.id) AS first_id FROM pronunciations p WHERE p.word_id = w.id GROUP BY p.ipa) x) AS ipa,
      -- Gom các từ loại tiếng Việt không trùng lặp thành một chuỗi.
      (SELECT string_agg(x.name_vi, ', ' ORDER BY x.first_id)
         FROM (SELECT ps.name_vi, MIN(d.id) AS first_id
                 FROM definitions d JOIN parts_of_speech ps ON ps.id = d.pos_id
                WHERE d.word_id = w.id GROUP BY ps.name_vi) x) AS pos,
      -- Ưu tiên lấy các nghĩa ngắn (translations); nếu không có thì lấy giải nghĩa chi tiết đầu tiên.
      COALESCE(
        (SELECT string_agg(t.translation, '; ' ORDER BY t.id) FROM translations t WHERE t.word_id = w.id),
        (SELECT d.definition_vi FROM definitions d WHERE d.word_id = w.id ORDER BY d.id LIMIT 1)
      ) AS meaning,
      -- Lấy một câu ví dụ tiếng Anh đầu tiên (nếu có).
      (SELECT e.sentence_en FROM examples e JOIN definitions d ON d.id = e.definition_id
        WHERE d.word_id = w.id AND e.sentence_en IS NOT NULL ORDER BY d.id, e.id LIMIT 1) AS example
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE s.user_id = ${uid}
    ORDER BY s.saved_at DESC, w.id DESC`;
}

// isSaved: Kiểm tra xem người dùng (uid) đã lưu từ (wordId) hay chưa (trả về true/false).
export async function isSaved(uid: number, wordId: number): Promise<boolean> {
  // Dùng SELECT 1 ... LIMIT 1 để kiểm tra tồn tại nhanh nhất có thể mà không cần tải dữ liệu cột.
  const rows = await sql`SELECT 1 FROM saved_words WHERE user_id = ${uid} AND word_id = ${wordId} LIMIT 1`;
  return rows.length > 0;
}
