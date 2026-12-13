// Truy vấn về từ vựng: tìm từ, gợi ý khi gõ, Từ của ngày và từ của chính người dùng
import "server-only";
import { getDictionary } from "@/lib/db/dictionary";
import { sql } from "@/lib/db/postgres";
import type { Word, WordListItem } from "@/lib/definitions";
import { listColumns, visible } from "./sql-fragments";

// listPos: danh sách từ loại (dùng cho ô chọn trong form thêm từ)
export async function listPos() {
  return sql<{ id: number; name_en: string; name_vi: string }[]>`
    SELECT id, name_en, name_vi FROM parts_of_speech ORDER BY id`; // sắp xếp theo mã
}

// findVisible: tìm một từ theo chữ, ưu tiên từ của chính mình, rồi tới từ có mã nhỏ nhất
export async function findVisible(headword: string, uid: number): Promise<Word | null> {
  const [row] = await sql<Word[]>`
    SELECT w.* FROM words w
    WHERE w.headword = ${headword} AND ${visible(uid)} -- đúng chữ và nhìn thấy được
    ORDER BY (w.created_by = ${uid}) DESC NULLS LAST, w.id ASC -- từ của mình lên trước
    LIMIT 1`;
  return row ?? null; // không có thì trả null
}

// findVisibleById: tìm một từ theo mã số (dùng khi lưu hoặc bỏ lưu)
export async function findVisibleById(id: number, uid: number): Promise<Word | null> {
  if (!Number.isInteger(id)) return null; // mã không phải số nguyên thì coi như không có
  const [row] = await sql<Word[]>`
    SELECT w.* FROM words w WHERE w.id = ${id} AND ${visible(uid)} LIMIT 1`;
  return row ?? null; // không có thì trả null
}

// suggestWords: gợi ý từ khi gõ (khớp phần đầu của từ), gộp kết quả từ PostgreSQL và SQLite
export async function suggestWords(q: string, uid: number): Promise<string[]> {
  const prefix = `${q}%`; // % nghĩa là "theo sau là gì cũng được"

  // từ trong PostgreSQL mà người dùng nhìn thấy được
  const local = await sql<{ headword: string }[]>`
    SELECT DISTINCT w.headword FROM words w
    WHERE w.headword ILIKE ${prefix} AND ${visible(uid)}
    ORDER BY w.headword ASC LIMIT 8`;

  let fromDictionary: string[] = []; // từ trong từ điển SQLite
  try {
    const rows = getDictionary()
      .prepare("SELECT word FROM words WHERE word LIKE ? AND lang_code = 'en' ORDER BY word ASC LIMIT 8")
      .all(prefix) as { word: string }[];
    fromDictionary = rows.map((row) => row.word.toLowerCase()); // đổi sang chữ thường
  } catch {
    fromDictionary = []; // chưa có tệp từ điển thì bỏ qua phần này
  }

  // gộp, bỏ từ trùng, lấy tối đa 12 từ
  return [...new Set([...local.map((row) => row.headword), ...fromDictionary])].slice(0, 12);
}

// getWordOfTheDay: lấy Từ của ngày theo ngày trong tháng
export async function getWordOfTheDay(dayOfMonth: number): Promise<string | null> {
  const [row] = await sql<{ headword: string }[]>`
    SELECT headword FROM word_of_the_day WHERE day_of_month = ${dayOfMonth} LIMIT 1`;
  return row?.headword ?? null; // không có thì trả null
}

// listMyWords: các từ do chính người dùng thêm
export async function listMyWords(uid: number): Promise<WordListItem[]> {
  const rows = await sql<WordListItem[]>`
    SELECT ${listColumns()} FROM words w WHERE w.created_by = ${uid} ORDER BY w.id DESC`;
  return [...rows];
}
