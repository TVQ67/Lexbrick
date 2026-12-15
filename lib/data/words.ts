/**
 * @summary Các truy vấn cốt lõi về từ vựng: danh sách từ loại, tìm từ theo chữ/ID, gợi ý từ khi gõ, Từ của ngày và từ do người dùng tạo.
 * @purpose Là lớp truy vấn nền tảng dùng chung cho nhiều trang và Server Action trong toàn bộ ứng dụng Lexbrick.
 * @role Server Data Query
 * @usedIn app/api/suggest/route.ts, app/word/[headword]/page.tsx, app/words/new/page.tsx, app/words/[id]/edit/page.tsx, app/profile/page.tsx, components/words/word-of-the-day.tsx, lib/actions/reports.ts, lib/actions/saved.ts, lib/actions/words.ts
 * @flow Cung cấp các hàm đọc PostgreSQL (có áp dụng điều kiện visible theo uid) và kết hợp thêm SQLite cho tính năng gợi ý từ khi gõ (suggestWords).
 */

// "server-only": Chỉ chạy trên máy chủ.
import "server-only";
// getDictionary: Mở kết nối chỉ đọc tới file từ điển SQLite (dictionary_en_vi.db).
import { getDictionary } from "@/lib/db/dictionary";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { sql } from "@/lib/db/postgres";
// Word, WordListItem: Kiểu dữ liệu đầy đủ và rút gọn của một từ vựng.
import type { User, Word, WordListItem } from "@/lib/definitions";
// listColumns, visible: Các đoạn SQL dùng chung cho cột danh sách và điều kiện quyền xem từ.
import { listColumns, visible } from "./sql-fragments";

// listPos: Lấy toàn bộ danh sách từ loại (Danh từ, Động từ, Tính từ...) để hiển thị trong ô chọn của form thêm/sửa từ.
export async function listPos() {
  return sql<{ id: number; name_en: string; name_vi: string }[]>`
    SELECT id, name_en, name_vi FROM parts_of_speech ORDER BY id`;
}

// findVisible: Tìm một từ theo từ khóa (headword) trong phạm vi người dùng (uid) được phép xem.
// Nếu có cả từ cá nhân và từ chung trùng chữ, ưu tiên trả về từ của chính người dùng trước.
export async function findVisible(headword: string, uid: number): Promise<Word | null> {
  const [row] = await sql<Word[]>`
    SELECT w.* FROM words w
    WHERE w.headword = ${headword} AND ${visible(uid)}
    ORDER BY (w.created_by = ${uid}) DESC NULLS LAST, w.id ASC
    LIMIT 1`;
  return row ?? null;
}

// canEdit: Quy tắc sửa từ dùng chung cho cả trang và Server Action: chủ sở hữu sửa từ của mình; quản trị viên sửa từ chung (created_by là null).
export function canEdit(word: Pick<Word, "created_by">, user: User): boolean {
  return word.created_by === user.id || (word.created_by === null && user.role === "admin");
}

// findVisibleById: Tìm một từ theo mã số ID và kiểm tra người dùng (uid) có quyền xem từ đó không (dùng khi lưu từ hoặc báo lỗi).
export async function findVisibleById(id: number, uid: number): Promise<Word | null> {
  const [row] = await sql<Word[]>`
    SELECT w.* FROM words w WHERE w.id = ${id} AND ${visible(uid)} LIMIT 1`;
  return row ?? null;
}

// suggestWords: Gợi ý tối đa 12 từ bắt đầu bằng chuỗi q khi người dùng đang gõ vào ô tìm kiếm.
// Kết hợp kết quả từ cả PostgreSQL (từ cá nhân + từ đã nhập) và kho từ điển SQLite.
export async function suggestWords(q: string, uid: number): Promise<string[]> {
  // Mẫu prefix "từ%" nghĩa là bắt đầu bằng chuỗi q.
  const prefix = `${q}%`;

  // 1. Tìm tối đa 8 từ khớp phần đầu trong PostgreSQL mà người dùng nhìn thấy được.
  const local = await sql<{ headword: string }[]>`
    SELECT DISTINCT w.headword FROM words w
    WHERE w.headword ILIKE ${prefix} AND ${visible(uid)}
    ORDER BY w.headword ASC LIMIT 8`;

  // 2. Tìm thêm tối đa 8 từ khớp phần đầu trong từ điển SQLite (file .db được đóng gói sẵn cùng ứng dụng).
  const fromDictionary = (
    getDictionary()
      .prepare("SELECT word FROM words WHERE word LIKE ? AND lang_code = 'en' ORDER BY word ASC LIMIT 8")
      .all(prefix) as { word: string }[]
  ).map((row) => row.word.toLowerCase());

  // Gộp 2 nguồn, dùng Set để loại bỏ từ trùng lặp rồi lấy tối đa 12 gợi ý.
  return [...new Set([...local.map((row) => row.headword), ...fromDictionary])].slice(0, 12);
}

// getWordOfTheDay: Lấy từ khóa "Từ của ngày" tương ứng với ngày trong tháng (1..31).
export async function getWordOfTheDay(dayOfMonth: number): Promise<string | null> {
  const [row] = await sql<{ headword: string }[]>`
    SELECT headword FROM word_of_the_day WHERE day_of_month = ${dayOfMonth} LIMIT 1`;
  return row?.headword ?? null;
}

// listMyWords: Lấy danh sách toàn bộ từ vựng do chính người dùng (uid) tự thêm, từ mới nhất xếp lên đầu.
export async function listMyWords(uid: number): Promise<WordListItem[]> {
  const rows = await sql<WordListItem[]>`
    SELECT ${listColumns()} FROM words w WHERE w.created_by = ${uid} ORDER BY w.id DESC`;
  return [...rows];
}
