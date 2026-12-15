/**
 * @summary Lấy toàn bộ dữ liệu chi tiết của một từ vựng để hiển thị ở trang xem từ và điền sẵn vào form chỉnh sửa từ.
 * @purpose Gom dữ liệu từ nhiều bảng con (phiên âm, nghĩa ngắn, giải nghĩa, ví dụ, từ liên quan) thành cấu trúc thuận tiện cho giao diện.
 * @role Server Data Query
 * @usedIn app/word/[headword]/page.tsx, components/words/word-of-the-day.tsx, app/words/[id]/edit/page.tsx
 * @flow (1) getWordDetail: Chạy song song 5 truy vấn bảng con -> Ghép ví dụ vào từng giải nghĩa -> Gom các giải nghĩa theo từng từ loại (DefinitionGroup). (2) getWordForEdit: Kiểm tra quyền sửa (chủ từ hoặc admin với từ chung) -> Lấy dữ liệu 4 bảng con -> Định dạng lại cho form sửa.
 */

// "server-only": Chỉ chạy trên máy chủ.
import "server-only";
// sql: Kết nối PostgreSQL dạng parameterized query chống SQL injection.
import { canEdit } from "@/lib/data/words";
import { sql } from "@/lib/db/postgres";
// Các kiểu dữ liệu cho chi tiết từ và form chỉnh sửa từ.
import type { Definition, DefinitionGroup, Pronunciation, Relation, User, Word, WordDetail, WordEditData } from "@/lib/definitions";

// getWordDetail: Lấy đầy đủ phiên âm, nghĩa ngắn, các nhóm giải nghĩa (kèm ví dụ) và từ liên quan của một từ theo wordId.
export async function getWordDetail(wordId: number): Promise<WordDetail> {
  // Chạy đồng thời 5 truy vấn tới 5 bảng con bằng Promise.all để giảm thời gian phản hồi.
  const [pronunciations, translations, definitions, examples, relations] = await Promise.all([
    sql<Pronunciation[]>`SELECT ipa, region FROM pronunciations WHERE word_id = ${wordId} ORDER BY id`,
    sql<{ translation: string }[]>`SELECT translation FROM translations WHERE word_id = ${wordId} ORDER BY id`,
    sql<Omit<Definition, "examples">[]>`
      SELECT d.id, d.pos_id, d.definition_en, d.definition_vi, p.name_en AS pos_en, p.name_vi AS pos_vi
      FROM definitions d JOIN parts_of_speech p ON p.id = d.pos_id
      WHERE d.word_id = ${wordId} ORDER BY d.id`,
    sql<{ definition_id: number; sentence_en: string | null; sentence_vi: string | null }[]>`
      SELECT e.definition_id, e.sentence_en, e.sentence_vi
      FROM examples e JOIN definitions d ON d.id = e.definition_id
      WHERE d.word_id = ${wordId} ORDER BY e.id`,
    sql<Relation[]>`
      SELECT r.related_word, t.name_vi AS type_vi
      FROM word_relations r JOIN relation_types t ON t.id = r.relation_type_id
      WHERE r.word_id = ${wordId} ORDER BY t.id, r.id`,
  ]);

  // Mảng chứa các giải nghĩa đã được gom nhóm theo từng từ loại (ví dụ: Danh từ, Động từ...).
  const groups: DefinitionGroup[] = [];
  for (const def of definitions) {
    // Gắn danh sách câu ví dụ thuộc về giải nghĩa hiện tại (so khớp definition_id).
    const withExamples: Definition = {
      ...def,
      examples: examples
        .filter((e) => e.definition_id === def.id)
        .map((e) => ({ sentence_en: e.sentence_en, sentence_vi: e.sentence_vi })),
    };
    // Tìm nhóm từ loại tương ứng; nếu chưa có thì tạo nhóm mới rồi thêm vào danh sách.
    let group = groups.find((g) => g.pos_en === def.pos_en);
    if (!group) {
      group = { pos_en: def.pos_en, pos_vi: def.pos_vi, definitions: [] };
      groups.push(group);
    }
    group.definitions.push(withExamples);
  }

  return {
    pronunciations: [...pronunciations],
    translations: translations.map((t) => t.translation),
    groups,
    relations: [...relations],
  };
}

// getWordForEdit: Lấy thông tin từ và dữ liệu thô để điền sẵn vào form chỉnh sửa (/words/[id]/edit).
// Quy tắc quyền hạn: xem canEdit trong lib/data/words.ts (chủ sở hữu sửa từ của mình; admin sửa từ chung).
export async function getWordForEdit(id: number, user: User): Promise<{ word: Word; form: WordEditData } | null> {
  // Nếu id không phải số nguyên hợp lệ thì trả về null ngay, tránh lỗi SQL.
  if (!Number.isInteger(id)) return null;
  // Kiểm tra từ tồn tại và người dùng có quyền sửa (quy tắc canEdit dùng chung).
  const [word] = await sql<Word[]>`SELECT * FROM words WHERE id = ${id}`;
  if (!word || !canEdit(word, user)) return null;

  // Chạy song song 4 truy vấn lấy dữ liệu chi tiết để đổ vào form.
  const [pronunciations, translations, senses, relations] = await Promise.all([
    sql<{ ipa: string; region: string | null }[]>`SELECT ipa, region FROM pronunciations WHERE word_id = ${id} ORDER BY id`,
    sql<{ translation: string }[]>`SELECT translation FROM translations WHERE word_id = ${id} ORDER BY id`,
    sql<{ pos_id: number; definition_vi: string | null; definition_en: string | null; example_en: string | null; example_vi: string | null }[]>`
      SELECT d.pos_id, d.definition_vi, d.definition_en,
        (SELECT e.sentence_en FROM examples e WHERE e.definition_id = d.id ORDER BY e.id LIMIT 1) AS example_en,
        (SELECT e.sentence_vi FROM examples e WHERE e.definition_id = d.id ORDER BY e.id LIMIT 1) AS example_vi
      FROM definitions d WHERE d.word_id = ${id} ORDER BY d.id`,
    sql<{ related_word: string; name_en: string }[]>`
      SELECT r.related_word, t.name_en FROM word_relations r JOIN relation_types t ON t.id = r.relation_type_id
      WHERE r.word_id = ${id} ORDER BY r.id`,
  ]);

  // Hàm phụ nối danh sách từ liên quan cùng loại thành chuỗi ngăn cách bởi dấu phẩy (ví dụ "happy, joyful").
  const relationText = (type: string) => relations.filter((r) => r.name_en === type).map((r) => r.related_word).join(", ");
  return {
    word,
    form: {
      headword: word.headword,
      translation: translations.map((t) => t.translation).join(", "),
      pronunciations: pronunciations.map((p) => ({ ipa: p.ipa, region: p.region ?? "" })),
      senses: senses.map((d) => ({
        pos_id: String(d.pos_id),
        definition_vi: d.definition_vi ?? "",
        definition_en: d.definition_en ?? "",
        example_en: d.example_en ?? "",
        example_vi: d.example_vi ?? "",
      })),
      synonyms: relationText("synonym"),
      antonyms: relationText("antonym"),
      related: relationText("related"),
    },
  };
}
