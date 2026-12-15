/**
 * @summary Tìm từ trong PostgreSQL; nếu chưa có thì tự động nhập (import) từ đó từ kho từ điển SQLite sang PostgreSQL ngay lần tra đầu tiên.
 * @purpose Giúp CSDL PostgreSQL gọn nhẹ (chỉ chứa từ thực sự có người tra), đồng thời vẫn tra được hàng chục nghìn từ từ SQLite.
 * @role Server Data Query
 * @usedIn app/word/[headword]/page.tsx, components/words/word-of-the-day.tsx
 * @flow Kiểm tra từ trong PostgreSQL (findVisible) -> Nếu chưa có, mở SQLite tìm từ + phiên âm + nghĩa + ví dụ -> Chạy transaction PostgreSQL chép dữ liệu (ON CONFLICT DO NOTHING) -> Tìm lại từ PostgreSQL và trả về. Toàn bộ bọc trong React.cache() để tránh chạy trùng trong cùng một request.
 */

// "server-only": Chỉ chạy trên máy chủ vì cần truy cập cả SQLite lẫn PostgreSQL.
import "server-only";
// cache (React.cache): Ghi nhớ kết quả hàm trong phạm vi 1 lần tải trang (request), giúp generateMetadata và Page gọi cùng hàm mà chỉ chạy DB 1 lần.
import { cache } from "react";
// getDictionary: Mở kết nối chỉ đọc tới file từ điển SQLite (dictionary_en_vi.db).
import { getDictionary } from "@/lib/db/dictionary";
// sql: Kết nối PostgreSQL dùng chung.
import { sql } from "@/lib/db/postgres";
// Các kiểu dữ liệu hàng trong SQLite và kiểu Word trong PostgreSQL.
import type { DictDefinitionRow, DictPronunciationRow, DictWordRow, Word } from "@/lib/definitions";
// findVisible: Tìm từ nhìn thấy được trong PostgreSQL; listPos: Lấy bảng ánh xạ từ loại.
import { findVisible, listPos } from "./words";

// posNames: Bảng ánh xạ mã viết tắt của từ loại trong SQLite (như "n", "v", "adj") sang tên tiếng Anh chuẩn trong bảng parts_of_speech của PostgreSQL.
// Những mã không nằm trong bảng này (như idiom, name...) sẽ được xếp vào nhóm "other".
const posNames: Record<string, string> = {
  n: "noun",
  v: "verb",
  a: "adjective",
  d: "adverb",
  c: "conjunction",
  p: "pronoun",
  e: "preposition",
  o: "interjection",
  x: "determiner",
  adj: "adjective",
  adv: "adverb",
  pron: "pronoun",
  prep: "preposition",
  conj: "conjunction",
  interj: "interjection",
  det: "determiner",
};

// importFromSqlite: Chép một từ cùng phiên âm, nghĩa và ví dụ từ SQLite sang PostgreSQL (nếu chưa có ai chép trước).
async function importFromSqlite(headword: string): Promise<void> {
  const dict = getDictionary();
  // Tìm từ tiếng Anh trong SQLite (không phân biệt hoa thường).
  const entry = dict
    .prepare("SELECT id, word FROM words WHERE LOWER(word) = LOWER(?) AND lang_code = 'en' LIMIT 1")
    .get(headword) as DictWordRow | undefined;
  // Nếu từ điển SQLite cũng không có từ này thì dừng.
  if (!entry) return;

  // Lấy tối đa 3 phiên âm IPA của từ trong SQLite.
  const prons = dict
    .prepare("SELECT ipa, region FROM pronunciations WHERE word_id = ? LIMIT 3")
    .all(entry.id) as DictPronunciationRow[];
  // Lấy toàn bộ nghĩa và câu ví dụ đi kèm từ SQLite.
  const meanings = dict
    .prepare(
      "SELECT d.pos, d.definition, wd.example FROM word_definitions wd JOIN definitions d ON d.id = wd.definition_id WHERE wd.word_id = ?",
    )
    .all(entry.id) as DictDefinitionRow[];
  // Nếu từ không có nghĩa nào thì không chép sang PostgreSQL.
  if (meanings.length === 0) return;

  // Lấy danh sách từ loại từ PostgreSQL và tìm sẵn ID của loại "other" làm giá trị dự phòng.
  const posList = await listPos();
  const otherId = posList.find((p) => p.name_en === "other")!.id;
  // posIdOf: Chuyển mã từ loại từ SQLite sang pos_id tương ứng trong PostgreSQL.
  const posIdOf = (code: string | null) => {
    const key = (code ?? "").toLowerCase().trim();
    const fullName = posNames[key] ?? key;
    const found = posList.find((p) => p.name_en === fullName || p.name_vi.toLowerCase() === fullName);
    return found?.id ?? otherId;
  };
  // Rút ra tối đa 3 nghĩa ngắn khác nhau (cắt tối đa 255 ký tự) để lưu vào bảng translations.
  const shortMeanings = [...new Set(meanings.map((m) => m.definition.trim()).filter(Boolean))]
    .slice(0, 3)
    .map((text) => text.slice(0, 255));

  // Chạy toàn bộ quá trình chép trong 1 transaction PostgreSQL: nếu lỗi giữa chừng sẽ tự động hủy hết (rollback).
  await sql.begin(async (tx) => {
    // Chèn từ chung (created_by = NULL).
    // ON CONFLICT DO NOTHING: Nếu có 2 người tra cùng 1 từ mới cùng lúc, người đến sau sẽ bỏ qua an toàn mà không bị lỗi trùng khóa; khi đó RETURNING không trả về dòng nào.
    const [word] = await tx<{ id: number }[]>`
      INSERT INTO words (headword, created_by) VALUES (${headword}, NULL)
      ON CONFLICT DO NOTHING RETURNING id`;
    // Nếu không có dòng nào trả về nghĩa là từ đã được người khác chép xong ngay trước đó -> dừng luôn.
    if (!word) return;

    // Chuẩn bị dữ liệu phiên âm (bỏ dòng trống, cắt đúng độ dài cột DB) rồi chèn vào bảng pronunciations.
    const pronRows = prons
      .filter((p) => p.ipa)
      .map((p) => ({
        word_id: word.id,
        ipa: p.ipa!.slice(0, 100),
        region: p.region ? p.region.slice(0, 30) : null,
      }));
    if (pronRows.length > 0) {
      await tx`INSERT INTO pronunciations ${tx(pronRows, "word_id", "ipa", "region")}`;
    }

    // Chèn các nghĩa ngắn vào bảng translations.
    if (shortMeanings.length > 0) {
      const rows = shortMeanings.map((translation) => ({ word_id: word.id, translation }));
      await tx`INSERT INTO translations ${tx(rows, "word_id", "translation")}`;
    }

    // Chèn toàn bộ giải nghĩa vào bảng definitions và lấy lại danh sách id vừa tạo (theo đúng thứ tự).
    const defRows = meanings.map((m) => ({
      word_id: word.id,
      pos_id: posIdOf(m.pos),
      definition_en: null,
      definition_vi: m.definition,
    }));
    const defs = await tx<{ id: number }[]>`
      INSERT INTO definitions ${tx(defRows, "word_id", "pos_id", "definition_en", "definition_vi")} RETURNING id`;

    // Gắn câu ví dụ (nếu có) vào đúng definition_id tương ứng rồi chèn vào bảng examples.
    const exampleRows = meanings.flatMap((m, i) =>
      m.example ? [{ definition_id: defs[i].id, sentence_en: m.example.slice(0, 500), sentence_vi: null }] : [],
    );
    if (exampleRows.length > 0) {
      await tx`INSERT INTO examples ${tx(exampleRows, "definition_id", "sentence_en", "sentence_vi")}`;
    }
  });
}

// findOrImportWord: Hàm chính dùng khi mở trang chi tiết từ.
// Bọc trong React.cache() để nếu cả generateMetadata và component trang cùng gọi với (headword, uid) giống nhau thì chỉ thực thi 1 lần duy nhất.
export const findOrImportWord = cache(async (headword: string, uid: number): Promise<Word | null> => {
  // Bước 1: Tìm trong PostgreSQL trước (ưu tiên từ của user hoặc từ chung đã nhập).
  const existing = await findVisible(headword, uid);
  if (existing) return existing;
  // Bước 2: Chưa có trong PostgreSQL -> thử nhập từ kho SQLite sang PostgreSQL.
  await importFromSqlite(headword);
  // Bước 3: Tìm lại từ PostgreSQL sau khi nhập và trả về (hoặc null nếu SQLite cũng không có).
  return findVisible(headword, uid);
});
