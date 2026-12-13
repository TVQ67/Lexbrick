// Truy vấn về từ đã lưu của người dùng
import "server-only";
import { sql } from "@/lib/db/postgres";
import type { WordListItem } from "@/lib/definitions";
import { likePattern, listColumns } from "./sql-fragments";

// số dòng mỗi trang của danh sách đã lưu
const SAVED_PER_PAGE = 12;

// savedFilter: điều kiện WHERE của danh sách đã lưu: đúng người dùng và (nếu có từ khóa) khớp từ hoặc một nghĩa ngắn
const savedFilter = (uid: number, query: string) =>
  query
    ? sql`s.user_id = ${uid} AND (
        w.headword ILIKE ${likePattern(query)}
        OR EXISTS (SELECT 1 FROM translations t WHERE t.word_id = w.id AND t.translation ILIKE ${likePattern(query)})
      )`
    : sql`s.user_id = ${uid}`;

// getSavedPages: tổng số trang của danh sách đã lưu (0 nếu không có dòng nào)
export async function getSavedPages(uid: number, query: string): Promise<number> {
  const [row] = await sql<{ total: number }[]>`
    SELECT COUNT(*)::int AS total
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE ${savedFilter(uid, query)}`;
  return Math.ceil(row.total / SAVED_PER_PAGE);
}

// listSaved: các từ đã lưu của một trang (page bắt đầu từ 1), từ lưu gần nhất lên đầu
export async function listSaved(uid: number, query: string, page: number): Promise<WordListItem[]> {
  const rows = await sql<WordListItem[]>`
    SELECT ${listColumns()}
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE ${savedFilter(uid, query)}
    ORDER BY s.saved_at DESC, w.id DESC
    LIMIT ${SAVED_PER_PAGE} OFFSET ${(page - 1) * SAVED_PER_PAGE}`;
  return [...rows];
}

// listSavedForExport: toàn bộ từ đã lưu (không phân trang) để xuất CSV: từ, phiên âm, loại từ, nghĩa, một ví dụ
export async function listSavedForExport(uid: number) {
  return sql<{ headword: string; ipa: string | null; pos: string | null; meaning: string | null; example: string | null }[]>`
    SELECT
      w.headword,
      (SELECT string_agg(x.ipa, ', ' ORDER BY x.first_id)
         FROM (SELECT p.ipa, MIN(p.id) AS first_id FROM pronunciations p WHERE p.word_id = w.id GROUP BY p.ipa) x) AS ipa,
      (SELECT string_agg(x.name_vi, ', ' ORDER BY x.first_id)
         FROM (SELECT ps.name_vi, MIN(d.id) AS first_id
                 FROM definitions d JOIN parts_of_speech ps ON ps.id = d.pos_id
                WHERE d.word_id = w.id GROUP BY ps.name_vi) x) AS pos,
      COALESCE(
        (SELECT string_agg(t.translation, '; ' ORDER BY t.id) FROM translations t WHERE t.word_id = w.id),
        (SELECT d.definition_vi FROM definitions d WHERE d.word_id = w.id ORDER BY d.id LIMIT 1)
      ) AS meaning,
      (SELECT e.sentence_en FROM examples e JOIN definitions d ON d.id = e.definition_id
        WHERE d.word_id = w.id AND e.sentence_en IS NOT NULL ORDER BY d.id, e.id LIMIT 1) AS example
    FROM saved_words s JOIN words w ON w.id = s.word_id
    WHERE s.user_id = ${uid}
    ORDER BY s.saved_at DESC, w.id DESC`;
}

// isSaved: người dùng đã lưu từ này chưa
export async function isSaved(uid: number, wordId: number): Promise<boolean> {
  const rows = await sql`SELECT 1 FROM saved_words WHERE user_id = ${uid} AND word_id = ${wordId} LIMIT 1`;
  return rows.length > 0; // có dòng nghĩa là đã lưu
}
