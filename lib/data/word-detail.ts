// Lấy chi tiết một từ để hiện trang từ và để điền vào form sửa từ
import "server-only";
import { sql } from "@/lib/db/postgres";
import type { Definition, DefinitionGroup, Pronunciation, Relation, User, Word, WordDetail, WordEditData } from "@/lib/definitions";

// getWordDetail: lấy toàn bộ phiên âm, nghĩa, ví dụ và từ liên quan của một từ
export async function getWordDetail(wordId: number): Promise<WordDetail> {
  // 5 truy vấn chạy song song cho nhanh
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

  const groups: DefinitionGroup[] = []; // các nghĩa gom theo từ loại
  for (const def of definitions) {
    // gắn các ví dụ của nghĩa này vào nghĩa
    const withExamples: Definition = {
      ...def,
      examples: examples
        .filter((e) => e.definition_id === def.id) // chỉ lấy ví dụ của nghĩa này
        .map((e) => ({ sentence_en: e.sentence_en, sentence_vi: e.sentence_vi })),
    };
    // tìm nhóm từ loại đã có, chưa có thì tạo nhóm mới
    let group = groups.find((g) => g.pos_en === def.pos_en);
    if (!group) {
      group = { pos_en: def.pos_en, pos_vi: def.pos_vi, definitions: [] };
      groups.push(group);
    }
    group.definitions.push(withExamples); // thêm nghĩa vào nhóm
  }

  return {
    pronunciations: [...pronunciations], // sao chép sang mảng thường
    translations: translations.map((t) => t.translation), // chỉ giữ chữ nghĩa
    groups, // nghĩa đã gom nhóm
    relations: [...relations], // sao chép sang mảng thường
  };
}

// getWordForEdit: lấy một từ và dữ liệu để điền vào trình sửa; chủ từ sửa từ của mình, admin sửa từ chung
export async function getWordForEdit(id: number, user: User): Promise<{ word: Word; form: WordEditData } | null> {
  if (!Number.isInteger(id)) return null;
  const isAdmin = user.role === "admin";
  const [word] = await sql<Word[]>`
    SELECT * FROM words
    WHERE id = ${id} AND (created_by = ${user.id} OR (created_by IS NULL AND ${isAdmin}::boolean))`;
  if (!word) return null;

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
