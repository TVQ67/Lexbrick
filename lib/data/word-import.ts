// Chép một từ từ từ điển SQLite sang PostgreSQL ngay lần đầu có người tra
import "server-only";
// cache: trong cùng một yêu cầu, hàm chỉ chạy một lần dù được gọi nhiều chỗ
import { cache } from "react";
import { getDictionary } from "@/lib/db/dictionary";
import { sql } from "@/lib/db/postgres";
import type { DictDefinitionRow, DictPronunciationRow, DictWordRow, Word } from "@/lib/definitions";
import { findVisible, listPos } from "./words";

// posNames: cột pos trong dictionary_en_vi.db dùng mã một chữ cái hoặc nhãn viết tắt, bảng này đổi sang tên đầy đủ
// mã không có trong bảng (idiom, name, ...) sẽ được xếp vào từ loại "other"
const posNames: Record<string, string> = {
  n: "noun", // danh từ
  v: "verb", // động từ
  a: "adjective", // tính từ
  d: "adverb", // trạng từ
  c: "conjunction", // liên từ
  p: "pronoun", // đại từ
  e: "preposition", // giới từ
  o: "interjection", // thán từ
  x: "determiner", // hạn định từ
  adj: "adjective", // viết tắt của tính từ
  adv: "adverb", // viết tắt của trạng từ
  pron: "pronoun", // viết tắt của đại từ
  prep: "preposition", // viết tắt của giới từ
  conj: "conjunction", // viết tắt của liên từ
  interj: "interjection", // viết tắt của thán từ
  det: "determiner", // viết tắt của hạn định từ
};

// importFromSqlite: chép một từ từ dictionary_en_vi.db (chỉ đọc) vào PostgreSQL; bỏ qua nếu từ đã được chép
async function importFromSqlite(headword: string): Promise<void> {
  const dict = getDictionary(); // mở từ điển SQLite
  // tìm từ tiếng Anh, không phân biệt hoa thường
  const entry = dict
    .prepare("SELECT id, word FROM words WHERE LOWER(word) = LOWER(?) AND lang_code = 'en' LIMIT 1")
    .get(headword) as DictWordRow | undefined;
  if (!entry) return; // từ điển không có từ này

  // lấy tối đa 3 phiên âm
  const prons = dict
    .prepare("SELECT ipa, region FROM pronunciations WHERE word_id = ? LIMIT 3")
    .all(entry.id) as DictPronunciationRow[];
  // lấy mọi nghĩa kèm ví dụ
  const meanings = dict
    .prepare(
      "SELECT d.pos, d.definition, wd.example FROM word_definitions wd JOIN definitions d ON d.id = wd.definition_id WHERE wd.word_id = ?",
    )
    .all(entry.id) as DictDefinitionRow[];
  if (meanings.length === 0) return; // từ không có nghĩa nào thì không chép

  const posList = await listPos(); // danh sách từ loại trong PostgreSQL
  const otherId = posList.find((p) => p.name_en === "other")!.id; // mã của từ loại "other"
  // posIdOf: đổi mã pos của từ điển sang mã từ loại trong PostgreSQL
  const posIdOf = (code: string | null) => {
    const key = (code ?? "").toLowerCase().trim(); // chữ thường, bỏ khoảng trắng
    const fullName = posNames[key] ?? key; // đổi mã viết tắt sang tên đầy đủ nếu có
    const found = posList.find((p) => p.name_en === fullName || p.name_vi.toLowerCase() === fullName);
    return found?.id ?? otherId; // không khớp thì dùng "other"
  };
  // nghĩa ngắn: lấy tối đa 3 nghĩa khác nhau, mỗi nghĩa cắt còn 255 ký tự
  const shortMeanings = [...new Set(meanings.map((m) => m.definition.trim()).filter(Boolean))]
    .slice(0, 3)
    .map((text) => text.slice(0, 255));

  // sql.begin: các lệnh INSERT bên dưới chạy trong một giao dịch, lỗi giữa chừng thì hủy hết
  await sql.begin(async (tx) => {
    // thêm từ chung (created_by NULL); nếu đã có người chép trước thì RETURNING không trả dòng nào
    const [word] = await tx<{ id: number }[]>`
      INSERT INTO words (headword, created_by) VALUES (${headword}, NULL)
      ON CONFLICT DO NOTHING RETURNING id`;
    if (!word) return; // đã có từ này rồi nên không chép nữa

    // các dòng phiên âm cần thêm
    const pronRows = prons
      .filter((p) => p.ipa) // bỏ dòng không có ký hiệu IPA
      .map((p) => ({
        word_id: word.id, // thuộc từ vừa thêm
        ipa: p.ipa!.slice(0, 100), // cắt còn 100 ký tự
        region: p.region ? p.region.slice(0, 30) : null, // vùng, cắt còn 30 ký tự
      }));
    if (pronRows.length > 0) {
      await tx`INSERT INTO pronunciations ${tx(pronRows, "word_id", "ipa", "region")}`;
    }

    // thêm các nghĩa ngắn
    if (shortMeanings.length > 0) {
      const rows = shortMeanings.map((translation) => ({ word_id: word.id, translation }));
      await tx`INSERT INTO translations ${tx(rows, "word_id", "translation")}`;
    }

    // các dòng nghĩa đầy đủ cần thêm
    const defRows = meanings.map((m) => ({
      word_id: word.id, // thuộc từ vừa thêm
      pos_id: posIdOf(m.pos), // mã từ loại
      definition_en: null, // từ điển gốc không có nghĩa tiếng Anh
      definition_vi: m.definition, // nghĩa tiếng Việt
    }));
    // RETURNING id trả về mã các nghĩa theo đúng thứ tự thêm vào
    const defs = await tx<{ id: number }[]>`
      INSERT INTO definitions ${tx(defRows, "word_id", "pos_id", "definition_en", "definition_vi")} RETURNING id`;

    // mỗi nghĩa có tối đa một ví dụ; i là thứ tự của nghĩa trong danh sách
    const exampleRows = meanings.flatMap((m, i) =>
      m.example ? [{ definition_id: defs[i].id, sentence_en: m.example.slice(0, 500), sentence_vi: null }] : [],
    );
    if (exampleRows.length > 0) {
      await tx`INSERT INTO examples ${tx(exampleRows, "definition_id", "sentence_en", "sentence_vi")}`;
    }
  });
}

// findOrImportWord: tìm từ trong PostgreSQL trước, chưa có thì chép từ SQLite rồi tìm lại
// bọc cache để generateMetadata và trang dùng chung một lần tra trong cùng yêu cầu
export const findOrImportWord = cache(async (headword: string, uid: number): Promise<Word | null> => {
  const existing = await findVisible(headword, uid); // thử tìm trước
  if (existing) return existing; // có rồi thì trả luôn
  await importFromSqlite(headword); // chưa có thì chép từ từ điển
  return findVisible(headword, uid); // tìm lại sau khi chép
});
